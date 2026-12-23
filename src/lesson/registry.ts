import type { LessonSlideScript, SlideMeta, SlideTimingManifest } from './types';

import slide01Script from '../../lessons/signals2/slide01.json';
import slide02Script from '../../lessons/signals2/slide02.json';
import slide03Script from '../../lessons/signals2/slide03.json';
import slide04Script from '../../lessons/signals2/slide04.json';
import slide05Script from '../../lessons/signals2/slide05.json';
import slide06Script from '../../lessons/signals2/slide06.json';
import slide07Script from '../../lessons/signals2/slide07.json';
import slide08Script from '../../lessons/signals2/slide08.json';
import slide09Script from '../../lessons/signals2/slide09.json';
import slide10Script from '../../lessons/signals2/slide10.json';
import slide11Script from '../../lessons/signals2/slide11.json';
import slide12Script from '../../lessons/signals2/slide12.json';
import slide13Script from '../../lessons/signals2/slide13.json';
import slide14Script from '../../lessons/signals2/slide14.json';
import slide15Script from '../../lessons/signals2/slide15.json';

import slide01Meta from '../../public/lessons/signals2/slide01/meta.json';
import slide02Meta from '../../public/lessons/signals2/slide02/meta.json';
import slide03Meta from '../../public/lessons/signals2/slide03/meta.json';
import slide04Meta from '../../public/lessons/signals2/slide04/meta.json';
import slide05Meta from '../../public/lessons/signals2/slide05/meta.json';
import slide06Meta from '../../public/lessons/signals2/slide06/meta.json';
import slide07Meta from '../../public/lessons/signals2/slide07/meta.json';
import slide08Meta from '../../public/lessons/signals2/slide08/meta.json';
import slide09Meta from '../../public/lessons/signals2/slide09/meta.json';
import slide10Meta from '../../public/lessons/signals2/slide10/meta.json';
import slide11Meta from '../../public/lessons/signals2/slide11/meta.json';
import slide12Meta from '../../public/lessons/signals2/slide12/meta.json';
import slide13Meta from '../../public/lessons/signals2/slide13/meta.json';
import slide14Meta from '../../public/lessons/signals2/slide14/meta.json';
import slide15Meta from '../../public/lessons/signals2/slide15/meta.json';

import slide01Timing from '../../public/lessons/signals2/slide01/timing.json';
import slide02Timing from '../../public/lessons/signals2/slide02/timing.json';
import slide03Timing from '../../public/lessons/signals2/slide03/timing.json';
import slide04Timing from '../../public/lessons/signals2/slide04/timing.json';
import slide05Timing from '../../public/lessons/signals2/slide05/timing.json';
import slide06Timing from '../../public/lessons/signals2/slide06/timing.json';
import slide07Timing from '../../public/lessons/signals2/slide07/timing.json';
import slide08Timing from '../../public/lessons/signals2/slide08/timing.json';
import slide09Timing from '../../public/lessons/signals2/slide09/timing.json';
import slide10Timing from '../../public/lessons/signals2/slide10/timing.json';
import slide11Timing from '../../public/lessons/signals2/slide11/timing.json';
import slide12Timing from '../../public/lessons/signals2/slide12/timing.json';
import slide13Timing from '../../public/lessons/signals2/slide13/timing.json';
import slide14Timing from '../../public/lessons/signals2/slide14/timing.json';
import slide15Timing from '../../public/lessons/signals2/slide15/timing.json';

export interface LessonSlideEntry {
  id: string;
  slide: number;
  script: LessonSlideScript;
  meta: SlideMeta;
  manifest: SlideTimingManifest;
}

const makeEntry = (
  slide: number,
  script: unknown,
  meta: unknown,
  manifest: unknown,
): LessonSlideEntry => ({
  id: `LessonSlide${String(slide).padStart(2, '0')}`,
  slide,
  script: script as LessonSlideScript,
  meta: meta as SlideMeta,
  manifest: manifest as SlideTimingManifest,
});

export const LESSON_SLIDES: LessonSlideEntry[] = [
  makeEntry(1, slide01Script, slide01Meta, slide01Timing),
  makeEntry(2, slide02Script, slide02Meta, slide02Timing),
  makeEntry(3, slide03Script, slide03Meta, slide03Timing),
  makeEntry(4, slide04Script, slide04Meta, slide04Timing),
  makeEntry(5, slide05Script, slide05Meta, slide05Timing),
  makeEntry(6, slide06Script, slide06Meta, slide06Timing),
  makeEntry(7, slide07Script, slide07Meta, slide07Timing),
  makeEntry(8, slide08Script, slide08Meta, slide08Timing),
  makeEntry(9, slide09Script, slide09Meta, slide09Timing),
  makeEntry(10, slide10Script, slide10Meta, slide10Timing),
  makeEntry(11, slide11Script, slide11Meta, slide11Timing),
  makeEntry(12, slide12Script, slide12Meta, slide12Timing),
  makeEntry(13, slide13Script, slide13Meta, slide13Timing),
  makeEntry(14, slide14Script, slide14Meta, slide14Timing),
  makeEntry(15, slide15Script, slide15Meta, slide15Timing),
];
