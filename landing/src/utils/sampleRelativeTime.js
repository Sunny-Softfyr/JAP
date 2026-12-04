const SAMPLE_RELATIVE_OFFSETS = [
  { hi: "1 घंटे पहले", en: "1h ago" },
  { hi: "2 घंटे पहले", en: "2h ago" },
  { hi: "3 घंटे पहले", en: "3h ago" },
  { hi: "4 घंटे पहले", en: "4h ago" },
  { hi: "5 घंटे पहले", en: "5h ago" },
  { hi: "6 घंटे पहले", en: "6h ago" },
  { hi: "7 घंटे पहले", en: "7h ago" },
  { hi: "8 घंटे पहले", en: "8h ago" },
  { hi: "9 घंटे पहले", en: "9h ago" },
  { hi: "10 घंटे पहले", en: "10h ago" },
  { hi: "11 घंटे पहले", en: "11h ago" },
  { hi: "12 घंटे पहले", en: "12h ago" },
  { hi: "14 घंटे पहले", en: "14h ago" },
  { hi: "16 घंटे पहले", en: "16h ago" },
  { hi: "18 घंटे पहले", en: "18h ago" },
  { hi: "20 घंटे पहले", en: "20h ago" },
  { hi: "22 घंटे पहले", en: "22h ago" },
  { hi: "1 दिन पहले", en: "1d ago" },
  { hi: "2 दिन पहले", en: "2d ago" },
];

export function getSampleRelativeTime(itemId, isHi) {
  const str = String(itemId || "sample");
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const entry = SAMPLE_RELATIVE_OFFSETS[(hash >>> 0) % SAMPLE_RELATIVE_OFFSETS.length];
  return isHi ? entry.hi : entry.en;
}
