#!/usr/bin/env node
/**
 * Generate expressive teacher narration WAVs using Gemini TTS (gemini-3.8-flash-tts).
 *
 * Uses the official Gemini API speech-generation REST schema (v1beta generateContent):
 *   https://ai.google.dev/gemini-api/docs/speech-generation
 *   - One prebuilt voice throughout (default: "Charon", override via GEMINI_TTS_VOICE or lesson JSON)
 *   - Per-line acting direction passed via part.speechMetadata.style (never spoken verbatim)
 *   - Spoken text kept clean; inline vocal tags (<short pause>, <breath>) only for momentary sounds
 *   - Cached by SHA-256 of { model, voice, style, text } under .cache/tts/
 *   - Retries with exponential backoff on rate limits (429) and transient 5xx responses
 *   - Stops with a clear non-zero error if GEMINI_API_KEY is missing or TTS fails (NO robotic fallback)
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/tts.mjs --slide 7
 *   GEMINI_API_KEY=... node scripts/tts.mjs --slide all
 *   node scripts/tts.mjs --slide 7 --dry-run   (writes timing estimate only, no audio files)
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const DEFAULT_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts";
const DEFAULT_VOICE = process.env.GEMINI_TTS_VOICE || "Charon";
const CACHE_DIR = path.resolve(process.env.TTS_CACHE_DIR || ".cache/tts");
const LESSONS_DIR = path.resolve("lessons/signals2");
const PUBLIC_OUT_DIR = path.resolve("public/lessons/signals2");
const MAX_RETRIES = 8;
const PACE_DELAY_MS = Math.max(0, Number(process.env.TTS_DELAY_MS || "450"));
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function parseRetryAfterMs(headerVal) {
  if (!headerVal) return null;
  if (/^\d+(\.\d+)?$/.test(headerVal.trim())) {
    return Math.ceil(Number(headerVal.trim()) * 1000);
  }
  const dateMs = Date.parse(headerVal);
  if (!Number.isNaN(dateMs)) {
    return Math.max(1000, dateMs - Date.now());
  }
  return null;
}

function writeFileAtomic(targetPath, bytes) {
  const tmpPath = `${targetPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, bytes);
  fs.renameSync(tmpPath, targetPath);
}

function parseArgs(argv) {
  const args = { slide: "7", dryRun: false, force: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--slide" && i + 1 < argv.length) {
      args.slide = argv[++i];
    } else if (a === "--dry-run") {
      args.dryRun = true;
    } else if (a === "--force") {
      args.force = true;
    }
  }
  return args;
}

function sha256Hex(payload) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wrap headerless 16-bit linear PCM in a standard 44-byte RIFF/WAVE header.
 * If the buffer already starts with "RIFF", returns it unchanged.
 */
function ensureWavBuffer(bytes, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WAVE") {
    return bytes;
  }
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, 4, "ascii");
  header.writeUInt32LE(36 + bytes.length, 4);
  header.write("WAVE", 8, 4, "ascii");
  header.write("fmt ", 12, 4, "ascii");
  header.writeUInt32LE(16, 16); // PCM fmt chunk length
  header.writeUInt16LE(1, 20); // PCM format = 1
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, 4, "ascii");
  header.writeUInt32LE(bytes.length, 40);
  return Buffer.concat([header, bytes]);
}

/** Parse sample rate from a MIME string like "audio/L16;codec=pcm;rate=24000". */
function parseSampleRate(mimeType) {
  if (!mimeType) return 24000;
  const match = /rate=(\d+)/i.exec(mimeType);
  return match ? Number(match[1]) : 24000;
}

/**
 * Measure exact WAV duration in seconds directly from RIFF chunk headers.
 */
function measureWavDurationSec(wavBuffer) {
  if (wavBuffer.length < 44 || wavBuffer.subarray(0, 4).toString("ascii") !== "RIFF") {
    throw new Error("Invalid WAV buffer: missing RIFF header");
  }
  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;
  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.subarray(offset, offset + 4).toString("ascii");
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    if (chunkId === "fmt " && offset + 16 <= wavBuffer.length) {
      byteRate = wavBuffer.readUInt32LE(offset + 16);
    } else if (chunkId === "data") {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  if (!byteRate || !dataSize) {
    throw new Error("Invalid WAV buffer: missing fmt byteRate or data chunk");
  }
  return dataSize / byteRate;
}

/** Estimate speaking duration ONLY for explicit --dry-run preview manifests. */
function estimateDryRunDurationSec(text) {
  const clean = text.replace(/<[^>]+>/g, " ").trim();
  const words = clean ? clean.split(/\s+/).length : 1;
  // Target tutor pace: ~178 words per minute (~2.97 words/sec)
  return Math.max(1.2, Number((words / 2.95 + 0.35).toFixed(3)));
}

/**
 * Call Gemini TTS REST API with speechMetadata.style and prebuilt voice config.
 * Retries cleanly on 429 / transient 5xx with generous exponential backoff.
 */
async function synthesizeWithGemini({ apiKey, model, voice, text, style }) {
  const url = `${API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text,
            speechMetadata: {
              style,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: voice,
          },
        },
      },
    },
  };

  let lastError = null;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const json = await response.json();
        const parts = json?.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find((p) => p?.inlineData?.data);
        if (!audioPart) {
          throw new Error(
            `Gemini TTS returned no inlineData audio part (finishReason=${json?.candidates?.[0]?.finishReason ?? "unknown"})`
          );
        }
        const rawBytes = Buffer.from(audioPart.inlineData.data, "base64");
        const mimeType = audioPart.inlineData.mimeType || "audio/wav";
        const wavBytes = ensureWavBuffer(rawBytes, parseSampleRate(mimeType));
        if (wavBytes.length <= 44) {
          throw new Error("Gemini TTS returned an empty audio buffer");
        }
        return wavBytes;
      }

      const errText = await response.text().catch(() => "");
      const retryable = response.status === 429 || response.status >= 500;
      lastError = new Error(`Gemini TTS HTTP ${response.status}: ${errText.slice(0, 600)}`);

      if (!retryable || attempt === MAX_RETRIES) {
        throw lastError;
      }

      const retryAfterMs = parseRetryAfterMs(response.headers.get("retry-after"));
      const baseWait = Math.min(60000, 2500 * 2 ** (attempt - 1));
      const backoffMs = retryAfterMs ?? baseWait + Math.floor(Math.random() * 1200);
      console.warn(`[tts] Rate limit / transient error (${response.status}); waiting ${(backoffMs / 1000).toFixed(1)}s before retry ${attempt}/${MAX_RETRIES}`);
      await sleep(backoffMs);
    } catch (err) {
      lastError = err;
      if (attempt === MAX_RETRIES) {
        throw lastError;
      }
      if (err instanceof Error && /^Gemini TTS HTTP 4\d\d:/.test(err.message) && !/^Gemini TTS HTTP 429:/.test(err.message)) {
        throw err;
      }
      const backoffMs = Math.min(60000, 2500 * 2 ** (attempt - 1)) + Math.floor(Math.random() * 1000);
      console.warn(`[tts] Request error (${err.message}); waiting ${(backoffMs / 1000).toFixed(1)}s before retry ${attempt}/${MAX_RETRIES}`);
      await sleep(backoffMs);
    }
  }
  throw lastError ?? new Error("Gemini TTS failed unexpectedly");
}

function listSlideJsonFiles(selection) {
  if (!fs.existsSync(LESSONS_DIR)) {
    throw new Error(`Lessons directory not found: ${LESSONS_DIR}`);
  }
  const files = fs
    .readdirSync(LESSONS_DIR)
    .filter((f) => /^slide\d{2}\.json$/.test(f))
    .sort();

  if (selection === "all") {
    return files.map((f) => path.join(LESSONS_DIR, f));
  }

  const wanted = new Set(
    selection
      .split(",")
      .flatMap((part) => {
        const trimmed = part.trim();
        if (trimmed.includes("-")) {
          const [a, b] = trimmed.split("-").map(Number);
          return Array.from({ length: b - a + 1 }, (_, i) => a + i);
        }
        return [Number(trimmed)];
      })
      .filter((n) => Number.isFinite(n) && n > 0)
  );

  const matched = files.filter((f) => wanted.has(Number(f.slice(5, 7))));
  if (matched.length === 0) {
    throw new Error(`No lesson script files matched --slide ${selection} in ${LESSONS_DIR}`);
  }
  return matched.map((f) => path.join(LESSONS_DIR, f));
}

async function processSlideFile(filePath, { apiKey, dryRun, force }) {
  const script = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const slideNum = Number(script.slide);
  const slideKey = `slide${String(slideNum).padStart(2, "0")}`;
  const model = script.model || DEFAULT_MODEL;
  const voice = script.voice || DEFAULT_VOICE;
  const leadInSec = typeof script.leadInSec === "number" ? script.leadInSec : 0.45;
  const tailOutSec = typeof script.tailOutSec === "number" ? script.tailOutSec : 0.65;

  const slideOutDir = path.join(PUBLIC_OUT_DIR, slideKey);
  const audioOutDir = path.join(slideOutDir, "audio");
  fs.mkdirSync(audioOutDir, { recursive: true });
  if (!dryRun) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }

  let cursorSec = leadInSec;
  const timingLines = [];

  for (const line of script.lines) {
    if (!line.id || !line.say || !line.style) {
      throw new Error(`Slide ${slideNum}: line is missing required id, say, or style: ${JSON.stringify(line)}`);
    }
    const cacheKey = sha256Hex({ model, voice, style: line.style, text: line.say });
    const cacheFile = path.join(CACHE_DIR, `${cacheKey}.wav`);
    const safeId = String(line.id).replace(/[^a-zA-Z0-9._-]/g, "_");
    const outFileName = `${safeId}.wav`;
    const outFilePath = path.join(audioOutDir, outFileName);
    const relAudioPath = `lessons/signals2/${slideKey}/audio/${outFileName}`;
    const pauseAfterSec = typeof line.pauseAfter === "number" ? line.pauseAfter : 0.3;

    let durationSec = 0;
    let cached = false;

    if (dryRun) {
      durationSec = estimateDryRunDurationSec(line.say);
      console.log(`[dry-run] ${line.id} (~${durationSec.toFixed(2)}s): "${line.say}"`);
    } else {
      let wavBytes;
      if (!force && fs.existsSync(cacheFile)) {
        wavBytes = fs.readFileSync(cacheFile);
        cached = true;
        console.log(`[tts] cache hit  ${line.id} (${cacheKey.slice(0, 10)})`);
      } else {
        console.log(`[tts] generating ${line.id} (${model} / ${voice})...`);
        wavBytes = await synthesizeWithGemini({
          apiKey,
          model,
          voice,
          text: line.say,
          style: line.style,
        });
        writeFileAtomic(cacheFile, wavBytes);
        if (PACE_DELAY_MS > 0) {
          await sleep(PACE_DELAY_MS);
        }
      }
      writeFileAtomic(outFilePath, wavBytes);
      durationSec = Number(measureWavDurationSec(wavBytes).toFixed(4));
      console.log(`[tts] ready      ${line.id}: ${durationSec.toFixed(2)}s (cached=${cached})`);
    }

    timingLines.push({
      id: line.id,
      hash: cacheKey,
      audioFile: dryRun ? null : relAudioPath,
      startSec: Number(cursorSec.toFixed(4)),
      durationSec,
      pauseAfterSec,
      cached,
    });
    cursorSec += durationSec + pauseAfterSec;
  }

  const totalDurationSec = Number((cursorSec - (timingLines.at(-1)?.pauseAfterSec ?? 0) + tailOutSec).toFixed(4));
  const manifest = {
    slide: slideNum,
    model,
    voice,
    hasAudio: !dryRun,
    leadInSec,
    tailOutSec,
    totalDurationSec,
    generatedAt: new Date().toISOString(),
    lines: timingLines,
  };

  const manifestPath = path.join(slideOutDir, "timing.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`[tts] wrote ${manifestPath} (total=${totalDurationSec.toFixed(2)}s, hasAudio=${!dryRun})`);
}

async function main() {
  const args = parseArgs(process.argv);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!args.dryRun && !apiKey) {
    console.error(
      "ERROR: GEMINI_API_KEY environment variable is required to generate voice audio.\n" +
        "Set the GitHub Actions secret GEMINI_API_KEY or pass --dry-run for timing estimates only."
    );
    process.exit(1);
  }

  const files = listSlideJsonFiles(args.slide);
  for (const filePath of files) {
    await processSlideFile(filePath, { apiKey, dryRun: args.dryRun, force: args.force });
  }
}

main().catch((err) => {
  console.error(`ERROR: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
