import type { BillboardLiveSnapshot } from '../types/lyrics';
import type { SceneId } from '../types/pet';

function clipLyric(text: string, maxLen = 28): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 3).trimEnd()}...`;
}

export function isRealLyricLine(snap: BillboardLiveSnapshot): boolean {
  if (!snap.visible || !snap.track || !snap.isPlaying) return false;
  const line = snap.currentLine.trim();
  if (
    !line ||
    line.startsWith('♪') ||
    line.startsWith('Mencari lirik') ||
    line.startsWith('Lirik belum')
  ) {
    return false;
  }
  return line.length >= 4;
}

const THEME_RULES: {
  pattern: RegExp;
  pairs: [string, string][];
  solos: string[];
}[] = [
  {
    pattern:
      /\b(lelah|capek|penat|letih|tidur|malam|pulang|kerja|waktu|hari|pagi|tired|sleep|night|work|home)\b/i,
    pairs: [
      [
        'Lirik barusan nampol banget buat para budak deadline...',
        'Bener, bikin pengen matiin laptop terus rebahan sampai minggu depan.',
      ],
      [
        'Denger lirik ini pas suasana begini berasa syahdu ya.',
        'Syahdu sih, tapi inget cicilan tetep jalan terus bro.',
      ],
    ],
    solos: [
      'Liriknya ngena banget di punggung yang udah pegel...',
      'Dengerin bagian ini bikin makin males ngerjain task.',
    ],
  },
  {
    pattern: /\b(cinta|rindu|hati|sayang|kangen|kamu|luka|pergi|tinggal|rasa|love|heart|miss|you)\b/i,
    pairs: [
      [
        'Waduh, dengerin liriknya tuh! Ada yang langsung keinget seseorang nih.',
        'Diem lu, jangan bikin gua ikutan baper pas lagi santai!',
      ],
      [
        'Dalem banget sih lirik lagu ini...',
        'Iya, nusuk banget kayak chat dibaca doang gak dibales.',
      ],
    ],
    solos: [
      'Lirik bagian ini bikin suasana mendadak nyess banget anjir...',
      'Awas baper! Jangan malah nge-chat mantan habis ini!',
    ],
  },
  {
    pattern: /\b(hujan|senja|langit|angin|awan|jalan|terbang|bintang|matahari|rain|sky|fly|sun|wind)\b/i,
    pairs: [
      [
        'Lirik barusan nyambung banget sama pemandangan tempat ini.',
        'Serasa jadi soundtrack adegan utama, padahal kita cuma loncat-loncat.',
      ],
      [
        'Cocok banget nih liriknya sama suasana di arena.',
        'Nikmatin melodinya dulu sebelum kena pecut lagi!',
      ],
    ],
    solos: [
      'Vibe liriknya pas banget sama langit di sini~',
      'Denger lagu sambil bengong emang paling bener.',
    ],
  },
  {
    pattern: /\b(kuat|mimpi|bebas|cahaya|bahagia|senang|menang|harapan|semangat|dream|free|light|happy|shine)\b/i,
    pairs: [
      [
        'Dengerin lirik barusan bikin semangat naik dikit!',
        'Yoi, minimal cukup buat bertahan sampai jam pulang!',
      ],
      [
        'Asik banget vibe liriknya, gak bikin ngantuk!',
        'Gas terus, jangan mau kalah sama bug receh!',
      ],
    ],
    solos: [
      'Semangat! Lirik barusan lumayan nyemangatin meski agak halu!',
      'Denger lagu ini mendadak optimis, walau cuma 5 menit!',
    ],
  },
];

const SCENE_GENERIC_PAIRS: Record<
  SceneId,
  (snippet: string, title: string, artist: string) => [string, string][]
> = {
  desk: (snippet, title, artist) => [
    [
      `Dengerin deh lirik "${snippet}"!`,
      `Mantap juga lagu ${title} dari ${artist} nemenin lu nyari typo!`,
    ],
    [
      `Suka banget pas masuk "${snippet}"!`,
      `Setuju, lumayan buat nutupin suara kipas laptop yang mau meledak.`,
    ],
    [
      `Aku nyanyi ya: "${snippet}" ♪`,
      `Suaramu fals anjir, tapi lanjutin aja daripada sunyi.`,
    ],
  ],
  sakura: (snippet, title, artist) => [
    [
      `Pas banget denger "${snippet}" di bawah sakura!`,
      `Iya, lagu ${title} dari ${artist} bikin taman makin estetik buat pamer!`,
    ],
    [
      `Lirik "${snippet}" bikin piknik ini berasa anime banget.`,
      `Bener~ tinggal nunggu siapa yang mau traktir makanan beneran!`,
    ],
    [
      `Nyanyi pelan yuk: "${snippet}" ♪`,
      `Ditemenin kelopak sakura jatuh, berasa tokoh utama banget kita!`,
    ],
  ],
  beach: (snippet, title, artist) => [
    [
      `Denger "${snippet}" sambil lihat ombak tuh nikmat banget!`,
      `Lagu ${title} dari ${artist} cocok banget buat playlist kabur dari kerjaan!`,
    ],
    [
      `Asik nih bagian "${snippet}"!`,
      `Goyang santai di atas pasir yuk, bodo amat sama deadline!`,
    ],
    [
      `Aku nyanyi ya: "${snippet}" ♪`,
      `Suara ombak sama suaramu hampir sama berisiknya, tapi seru!`,
    ],
  ],
  castle: (snippet, title, artist) => [
    [
      `Lirik "${snippet}" berasa lagu pembuka quest epik!`,
      `Bener! ${title} karya ${artist} pantes diputar di aula kastil!`,
    ],
    [
      `Bagian "${snippet}" bikin semangat ksatria naik!`,
      `Siapkan tameng dan snack, kita serbu mangkuk makanan!`,
    ],
    [
      `Dengar gema "${snippet}" di aula batu ini ♪`,
      `Megah banget, berasa mau ngelawan bos dungeon!`,
    ],
  ],
  galau: (snippet, title, artist) => [
    [
      `Anjir... pas banget lagi hujan malah masuk "${snippet}"...`,
      `Lagu ${title} dari ${artist} emang sengaja nyayat hati tengah malam ya.`,
    ],
    [
      `Lirik "${snippet}" itu kenapa akurat banget nyindir hidup kita?!`,
      `Pelan-pelan aja... dengerin sampai puas, besok tetep harus jalan lagi.`,
    ],
    [
      `Nyanyi lirih: "${snippet}" ♪`,
      `Suara hujan sama lirik pedih gini emang bahaya buat yang belum move on.`,
    ],
  ],
};

const SCENE_GENERIC_SOLOS: Record<SceneId, (snippet: string, title: string) => string[]> = {
  desk: (snippet, title) => [
    `Ikut nyanyi: "${snippet}" ♪`,
    `Bagian "${snippet}" di ${title} candu banget buat nemenin lembur!`,
    `Dengerin ${title} biar kerjaan nyebelin gak terlalu kerasa~`,
  ],
  sakura: (snippet, title) => [
    `Nyanyi pelan di bawah sakura: "${snippet}" ♪`,
    `Lirik "${snippet}" di ${title} pas banget sama angin musim semi~`,
    `Piknik sambil dengerin ${title} rasanya damai, gak kayak hari Senin!`,
  ],
  beach: (snippet, title) => [
    `Ikut nyanyi bareng ombak: "${snippet}" ♪`,
    `Bagian "${snippet}" di ${title} pas banget buat santai di pantai!`,
    `Dengerin ${title} sambil kena angin laut, jauh lebih waras daripada di kantor!`,
  ],
  castle: (snippet, title) => [
    `Dendang ksatria: "${snippet}" ♪`,
    `Lirik "${snippet}" di ${title} terasa megah di aula kastil!`,
    `Dengerin ${title} sebelum berangkat quest nyari snack~`,
  ],
  galau: (snippet, title) => [
    `Malah masuk bagian "${snippet}" pas hujan turun deras di halte...`,
    `Lirik "${snippet}" di ${title} langsung ngingetin hal yang pengen dilupain.`,
    `Dengerin ${title} tengah malam begini emang ujian mental banget.`,
  ],
};

const SCENE_THIRD_LINES: Record<SceneId, (title: string) => string[]> = {
  desk: (title) => [
    `Aku juga suka banget bagian ini di ${title}!`,
    'Setuju! Ikut nyanyi pelan daripada dengerin suara revisi ♪',
    'Playlist ngoding hari ini menyelamatkan kewarasan!',
    'Goyang dikit boleh kan, bos?',
  ],
  sakura: (title) => [
    `Lagu ${title} pas banget sama suasana Taman Sakura!`,
    'Ikut nyanyi pelan di bawah pohon mekar ♪',
    'Damai banget playlist piknik kali ini!',
  ],
  beach: (title) => [
    `Vibe ${title} cocok banget buat kabur ke Pantai Piksel!`,
    'Ikut goyang bareng ombak ♪',
    'Playlist pantai terbaik buat ngelupain kerjaan!',
  ],
  castle: (title) => [
    `Lagu ${title} layak jadi lagu kebangsaan kastil!`,
    'Para ksatria ikut bersenandung pelan ♪',
    'Soundtrack petualangan paling mantap!',
  ],
  galau: (title) => [
    `Sialan... kenapa harus muter ${title} pas suasana sepi begini...`,
    'Ikut bengong bareng sambil dengerin liriknya...',
    'Sabar ya, lagu ini emang dalem banget buat malam hujan.',
  ],
};

export function buildLyricBanterPair(
  snap: BillboardLiveSnapshot,
  sceneId: SceneId
): [string, string] | null {
  if (!isRealLyricLine(snap) || !snap.track) return null;
  const snippet = clipLyric(snap.currentLine, 26);
  const title = clipLyric(snap.track.title, 22);
  const artist = clipLyric(snap.track.artist, 20);

  if (sceneId === 'galau' && Math.random() < 0.45) {
    const midnightPairs: [string, string][] = [
      [
        `"${snippet}"... kok pas banget nyindir hujan malam ini?`,
        'Iya anjir, tahan tangan lu jangan sampai nge-chat orang yang udah pergi.',
      ],
      [
        `Dengerin "${snippet}" di halte sepi gini bikin makin sesak.`,
        'Tenang, ada aku di sebelahmu kok. Pelan-pelan aja.',
      ],
    ];
    return midnightPairs[Math.floor(Math.random() * midnightPairs.length)];
  }

  for (const rule of THEME_RULES) {
    if (rule.pattern.test(snap.currentLine)) {
      const picked = rule.pairs[Math.floor(Math.random() * rule.pairs.length)];
      if (Math.random() < 0.55) {
        return [`"${snippet}" ~ ${picked[0]}`, picked[1]];
      }
      return picked;
    }
  }

  const genericPairs = SCENE_GENERIC_PAIRS[sceneId](snippet, title, artist);
  return genericPairs[Math.floor(Math.random() * genericPairs.length)];
}

export function buildLyricThirdLine(snap: BillboardLiveSnapshot, sceneId: SceneId): string {
  const title = snap.track ? clipLyric(snap.track.title, 20) : 'lagu ini';
  const lines = SCENE_THIRD_LINES[sceneId](title);
  return lines[Math.floor(Math.random() * lines.length)];
}

export function buildLyricSoloComment(
  snap: BillboardLiveSnapshot,
  sceneId: SceneId
): string | null {
  if (!isRealLyricLine(snap) || !snap.track) return null;
  const snippet = clipLyric(snap.currentLine, 26);
  const title = clipLyric(snap.track.title, 20);

  if (sceneId === 'galau' && Math.random() < 0.45) {
    return `"${snippet}"... cocok banget sama gerimis dingin di halte ini.`;
  }

  for (const rule of THEME_RULES) {
    if (rule.pattern.test(snap.currentLine)) {
      const solo = rule.solos[Math.floor(Math.random() * rule.solos.length)];
      return Math.random() < 0.5 ? `"${snippet}" ~ ${solo}` : solo;
    }
  }

  const genericSolos = SCENE_GENERIC_SOLOS[sceneId](snippet, title);
  return genericSolos[Math.floor(Math.random() * genericSolos.length)];
}
