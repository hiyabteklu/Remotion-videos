// Complete manifest of all 46 Ethiopian university logos stored in /public/*.jpg.
// Single source of truth for the 90-second fast-paced Wisdom Tower Academy promo video.

export type UniversityRegion = 'Central' | 'North' | 'South' | 'East' | 'West';

export interface UniversityItem {
  id: number;
  file: string;
  name: string;
  shortName: string;
  abbr: string;
  region: UniversityRegion;
}

export const UNIVERSITIES: UniversityItem[] = [
  {id: 1, file: 'addis-ababa-university.jpg', name: 'Addis Ababa University', shortName: 'Addis Ababa', abbr: 'AAU', region: 'Central'},
  {id: 2, file: 'adama-science-and-technology-university.jpg', name: 'Adama Science & Technology University', shortName: 'Adama S&T', abbr: 'ASTU', region: 'Central'},
  {id: 3, file: 'addis-ababa-science-and-technology-university.jpg', name: 'Addis Ababa Science & Technology University', shortName: 'Addis Ababa S&T', abbr: 'AASTU', region: 'Central'},
  {id: 4, file: 'adigrat-university.jpg', name: 'Adigrat University', shortName: 'Adigrat', abbr: 'ADU', region: 'North'},
  {id: 5, file: 'aksum-university.jpg', name: 'Aksum University', shortName: 'Aksum', abbr: 'AKU', region: 'North'},
  {id: 6, file: 'ambo-university.jpg', name: 'Ambo University', shortName: 'Ambo', abbr: 'AU', region: 'Central'},
  {id: 7, file: 'arba-minch-university.jpg', name: 'Arba Minch University', shortName: 'Arba Minch', abbr: 'AMU', region: 'South'},
  {id: 8, file: 'arsi-university.jpg', name: 'Arsi University', shortName: 'Arsi', abbr: 'ARU', region: 'Central'},
  {id: 9, file: 'assosa-university.jpg', name: 'Assosa University', shortName: 'Assosa', abbr: 'ASU', region: 'West'},
  {id: 10, file: 'bahir-dar-university.jpg', name: 'Bahir Dar University', shortName: 'Bahir Dar', abbr: 'BDU', region: 'North'},
  {id: 11, file: 'bonga-university.jpg', name: 'Bonga University', shortName: 'Bonga', abbr: 'BU', region: 'South'},
  {id: 12, file: 'borana-university.jpg', name: 'Borana University', shortName: 'Borana', abbr: 'BRU', region: 'South'},
  {id: 13, file: 'bule-hora-university.jpg', name: 'Bule Hora University', shortName: 'Bule Hora', abbr: 'BHU', region: 'South'},
  {id: 14, file: 'dambi-dollo-university.jpg', name: 'Dambi Dollo University', shortName: 'Dambi Dollo', abbr: 'DDU', region: 'West'},
  {id: 15, file: 'debark-university.jpg', name: 'Debark University', shortName: 'Debark', abbr: 'DKU', region: 'North'},
  {id: 16, file: 'debre-berhan-university.jpg', name: 'Debre Berhan University', shortName: 'Debre Berhan', abbr: 'DBU', region: 'Central'},
  {id: 17, file: 'debre-markos-university.jpg', name: 'Debre Markos University', shortName: 'Debre Markos', abbr: 'DMU', region: 'North'},
  {id: 18, file: 'debre-tabor-university.jpg', name: 'Debre Tabor University', shortName: 'Debre Tabor', abbr: 'DTU', region: 'North'},
  {id: 19, file: 'dilla-university.jpg', name: 'Dilla University', shortName: 'Dilla', abbr: 'DU', region: 'South'},
  {id: 20, file: 'dire-dawa-university.jpg', name: 'Dire Dawa University', shortName: 'Dire Dawa', abbr: 'DDU', region: 'East'},
  {id: 21, file: 'gambella-university.jpg', name: 'Gambella University', shortName: 'Gambella', abbr: 'GMU', region: 'West'},
  {id: 22, file: 'haramaya-university.jpg', name: 'Haramaya University', shortName: 'Haramaya', abbr: 'HU', region: 'East'},
  {id: 23, file: 'hawassa-university.jpg', name: 'Hawassa University', shortName: 'Hawassa', abbr: 'HwU', region: 'South'},
  {id: 24, file: 'injibara-university.jpg', name: 'Injibara University', shortName: 'Injibara', abbr: 'INU', region: 'North'},
  {id: 25, file: 'jigjiga-university.jpg', name: 'Jigjiga University', shortName: 'Jigjiga', abbr: 'JJU', region: 'East'},
  {id: 26, file: 'jimma-university.jpg', name: 'Jimma University', shortName: 'Jimma', abbr: 'JU', region: 'West'},
  {id: 27, file: 'jinka-university.jpg', name: 'Jinka University', shortName: 'Jinka', abbr: 'JKU', region: 'South'},
  {id: 28, file: 'kebri-dehar-university.jpg', name: 'Kebri Dehar University', shortName: 'Kebri Dehar', abbr: 'KDU', region: 'East'},
  {id: 29, file: 'kotebe-metropolitan-university.jpg', name: 'Kotebe Metropolitan University', shortName: 'Kotebe', abbr: 'KMU', region: 'Central'},
  {id: 30, file: 'madda-walabu-university.jpg', name: 'Madda Walabu University', shortName: 'Madda Walabu', abbr: 'MWU', region: 'South'},
  {id: 31, file: 'mekdela-amba-university.jpg', name: 'Mekdela Amba University', shortName: 'Mekdela Amba', abbr: 'MAU', region: 'North'},
  {id: 32, file: 'mekelle-university.jpg', name: 'Mekelle University', shortName: 'Mekelle', abbr: 'MU', region: 'North'},
  {id: 33, file: 'mettu-university.jpg', name: 'Mettu University', shortName: 'Mettu', abbr: 'MeU', region: 'West'},
  {id: 34, file: 'mizan-tepi-university.jpg', name: 'Mizan-Tepi University', shortName: 'Mizan-Tepi', abbr: 'MTU', region: 'West'},
  {id: 35, file: 'oda-bultum-university.jpg', name: 'Oda Bultum University', shortName: 'Oda Bultum', abbr: 'OBU', region: 'East'},
  {id: 36, file: 'raya-university.jpg', name: 'Raya University', shortName: 'Raya', abbr: 'RU', region: 'North'},
  {id: 37, file: 'salale-university.jpg', name: 'Salale University', shortName: 'Salale', abbr: 'SLU', region: 'Central'},
  {id: 38, file: 'semera-university.jpg', name: 'Semera University', shortName: 'Semera', abbr: 'SU', region: 'East'},
  {id: 39, file: 'university-of-gondar.jpg', name: 'University of Gondar', shortName: 'Gondar', abbr: 'UoG', region: 'North'},
  {id: 40, file: 'wachemo-university.jpg', name: 'Wachemo University', shortName: 'Wachemo', abbr: 'WCU', region: 'South'},
  {id: 41, file: 'werabe-university.jpg', name: 'Werabe University', shortName: 'Werabe', abbr: 'WRU', region: 'South'},
  {id: 42, file: 'wolaita-sodo-university.jpg', name: 'Wolaita Sodo University', shortName: 'Wolaita Sodo', abbr: 'WSU', region: 'South'},
  {id: 43, file: 'woldia-university.jpg', name: 'Woldia University', shortName: 'Woldia', abbr: 'WDU', region: 'North'},
  {id: 44, file: 'wolkite-university.jpg', name: 'Wolkite University', shortName: 'Wolkite', abbr: 'WKU', region: 'Central'},
  {id: 45, file: 'wollega-university.jpg', name: 'Wollega University', shortName: 'Wollega', abbr: 'WU', region: 'West'},
  {id: 46, file: 'wollo-university.jpg', name: 'Wollo University', shortName: 'Wollo', abbr: 'WoU', region: 'North'},
];

export const UNIVERSITY_COUNT = UNIVERSITIES.length;

// Curated high-speed hero spotlight sequence (16 flagship universities)
const SPOTLIGHT_FILES = [
  'addis-ababa-university.jpg',
  'adama-science-and-technology-university.jpg',
  'addis-ababa-science-and-technology-university.jpg',
  'bahir-dar-university.jpg',
  'haramaya-university.jpg',
  'jimma-university.jpg',
  'hawassa-university.jpg',
  'mekelle-university.jpg',
  'university-of-gondar.jpg',
  'arba-minch-university.jpg',
  'dire-dawa-university.jpg',
  'debre-berhan-university.jpg',
  'jigjiga-university.jpg',
  'wollega-university.jpg',
  'wollo-university.jpg',
  'ambo-university.jpg',
];

export const SPOTLIGHT_UNIVERSITIES: UniversityItem[] = SPOTLIGHT_FILES.map((file) => {
  const found = UNIVERSITIES.find((u) => u.file === file);
  if (!found) {
    throw new Error(`Missing spotlight university file: ${file}`);
  }
  return found;
});

// Exact non-overlapping halves covering ALL 46 universities (23 + 23 = 46)
export const WAVE_ONE_UNIVERSITIES: UniversityItem[] = UNIVERSITIES.slice(0, 23);
export const WAVE_TWO_UNIVERSITIES: UniversityItem[] = UNIVERSITIES.slice(23, 46);

// Deterministic chunking helper for marquee rows and multi-column parallax walls
export const chunkInto = <T,>(items: T[], groups: number): T[][] => {
  const buckets: T[][] = Array.from({length: groups}, () => []);
  items.forEach((item, idx) => {
    buckets[idx % groups].push(item);
  });
  return buckets;
};

export const filterUniversities = (query: string, region: UniversityRegion | 'All'): UniversityItem[] => {
  const q = query.trim().toLowerCase();
  return UNIVERSITIES.filter((u) => {
    const matchesRegion = region === 'All' || u.region === region;
    if (!matchesRegion) return false;
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.shortName.toLowerCase().includes(q) ||
      u.abbr.toLowerCase().includes(q) ||
      u.region.toLowerCase().includes(q)
    );
  });
};
