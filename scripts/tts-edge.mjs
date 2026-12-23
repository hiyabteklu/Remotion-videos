#!/usr/bin/env node
// Free narration with edge-tts (no API key). Writes the same WAVs and timing.json layout as tts.mjs.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const VOICE = process.env.EDGE_TTS_VOICE || "en-US-AndrewNeural";
const LESSONS = path.resolve("lessons/signals2");
const OUT = path.resolve("public/lessons/signals2");
const MAX_TRIES = 15;

const i = process.argv.indexOf("--slide");
const selection = (i > -1 ? process.argv[i + 1] : "all").trim().toLowerCase();
const wanted = selection === "all" ? null : new Set(selection.split(",").flatMap((p) => {
  const [a, b = a] = p.split("-").map(Number);
  return Array.from({ length: b - a + 1 }, (_, k) => a + k);
}));
const files = fs.readdirSync(LESSONS)
  .filter((f) => /^slide\d{2}\.json$/.test(f) && (!wanted || wanted.has(Number(f.slice(5, 7)))))
  .sort();
if (!files.length) throw new Error(`No slides matched ${selection}`);

function synth(text, wav) {
  const mp3 = `${wav}.mp3`;
  for (let attempt = 1; ; attempt++) {
    try {
      // stderr is captured so dropped connections don't flood the log with tracebacks
      execFileSync("edge-tts", [`--voice=${VOICE}`, `--text=${text}`, `--write-media=${mp3}`], { stdio: "pipe", timeout: 120000 });
      break;
    } catch (err) {
      if (attempt === MAX_TRIES) {
        console.error(String(err.stderr || err.message));
        throw new Error(`edge-tts failed ${MAX_TRIES} times`);
      }
      const wait = Math.min(attempt * 5, 30);
      console.log(`[edge-tts]   dropped, retry ${attempt} in ${wait}s`);
      execFileSync("sleep", [String(wait)]);
    }
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", "-map_metadata", "-1", "-bitexact", wav]);
  fs.rmSync(mp3);
}

for (const file of files) {
  const script = JSON.parse(fs.readFileSync(path.join(LESSONS, file), "utf8"));
  const key = file.replace(".json", "");
  const audioDir = path.join(OUT, key, "audio");
  fs.mkdirSync(audioDir, { recursive: true });
  const leadInSec = script.leadInSec ?? 0.45;
  const tailOutSec = script.tailOutSec ?? 0.65;
  let cursor = leadInSec;
  const lines = [];

  for (const line of script.lines) {
    const name = `${String(line.id).replace(/[^a-zA-Z0-9._-]/g, "_")}.wav`;
    const wav = path.join(audioDir, name);
    console.log(`[edge-tts] ${line.id}`);
    synth(line.say.replace(/<[a-z][a-z ]*>/gi, " "), wav);
    // 24 kHz mono 16-bit = 48000 bytes per second, after a 44-byte header
    const durationSec = Number(((fs.statSync(wav).size - 44) / 48000).toFixed(4));
    const pauseAfterSec = line.pauseAfter ?? 0.3;
    lines.push({ id: line.id, audioFile: `lessons/signals2/${key}/audio/${name}`, startSec: Number(cursor.toFixed(4)), durationSec, pauseAfterSec });
    cursor += durationSec + pauseAfterSec;
  }

  const totalDurationSec = Number((cursor - (lines.at(-1)?.pauseAfterSec ?? 0) + tailOutSec).toFixed(4));
  const manifest = { slide: Number(script.slide), model: "edge-tts", voice: VOICE, hasAudio: true, leadInSec, tailOutSec, totalDurationSec, generatedAt: new Date().toISOString(), lines };
  fs.writeFileSync(path.join(OUT, key, "timing.json"), JSON.stringify(manifest, null, 2) + "\n");
}
