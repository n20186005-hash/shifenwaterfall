import places from './nearby-places.json';
import visitNotes from './nearby-visit-notes.json';
import { olderPlaceDetails } from './nearby-old-details';
import type { GuidePageData } from './guides';

export const nearbyPlaces = places;

const mapsFor = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

interface PlaceRating {
  score: number;
  count?: number;
  sourceLabel?: string;
  placeLabel?: string;
  source: string;
  map: string;
  checked: string;
}

interface VisitNotes {
  rating?: PlaceRating;
  precautions: string;
  lodging: string;
  fee?: string;
  hours?: string;
  image?: string;
  photoSource?: string;
  photoCredit?: string;
  photoCaption?: string;
}

const notes: Record<string, VisitNotes> = visitNotes;

export interface PlaceDetails {
  name: string;
  kind: string;
  stay: string;
  observation: string;
  advice: string;
  steps: string[];
  photoSpots: string[];
  rating?: PlaceRating;
  precautions: string;
  lodging: string;
  photoSource?: string;
  photoCredit?: string;
  photoCaption?: string;
  entry: string;
  district: string;
  address?: string;
  fee?: string;
  manager?: string;
  managerSource?: string;
  about?: string;
  hours?: string;
  image?: string;
  transport?: string;
  source?: string;
  map: string;
  lat?: number;
  lon?: number;
}

const waterfallPark = 'https://newtaipei.travel/zh-tw/attractions/detail/109612';
const waterfallPaths = 'https://www.ntpc.gov.tw/ch/home.jsp?dataserno=202305300001&id=28';
const pingxiWaterfalls = 'https://www.pingxi.ntpc.gov.tw/home.jsp?act=be4f48068b2b0031&dataserno=77c4c44a9dba2ab98b712ebdd3a2bcd8&id=f06672ba2aadbd3c';

const existing = {
  'shifen-sky-lantern': { name: '十分老街天燈體驗區', entry: '十分老街，依店家指示抵達合法體驗範圍', transport: '搭平溪線到十分車站，從站口步行到十分街。體驗時段、費用和集合位置向各店家查詢。', source: 'https://newtaipei.travel/zh-tw/attractions/detail/110037' },
  'shifen-old-street': { name: '十分老街', entry: '十分車站旁的十分街', address: '新北市平溪區十分街', transport: '平溪線十分站出口即接老街；想先看瀑布可沿遊客中心方向走，再回街區。', hours: '店家各自公告營業時間。', source: 'https://newtaipei.travel/zh-tw/attractions/detail/110037' },
  'shifen-station': { name: '十分車站', entry: '臺鐵十分車站出入口', transport: '先在臺鐵查往十分的行駛班次，常見轉乘點為瑞芳；下車後一側往老街，經街區再走向瀑布。', manager: '臺灣鐵路公司營運車站。', source: 'https://newtaipei.travel/zh-tw/attractions/detail/110699' },
  'jingan-bridge': { name: '靜安吊橋', entry: '十分車站旁的吊橋橋頭', transport: '從十分站步行到老街旁的橋頭，觀景後原路回站區或往遊客中心。', source: 'https://newtaipei.travel/zh-tw/tour/39' },
  'yanjingdong-waterfall': { name: '眼鏡洞瀑布', entry: '十分瀑布步道的觀瀑吊橋', transport: '從十分遊客中心後方經四廣潭吊橋到觀瀑吊橋，在橋上看眼鏡洞的兩處岩凹。', manager: '新北市政府觀光旅遊局公告十分瀑布公園參觀時段及通行資訊。', source: waterfallPaths },
  'siguantan-potholes': { name: '四廣潭壺穴', entry: '十分遊客中心後方的四廣潭橋', transport: '從遊客中心沿吊橋動線前往四廣潭，留在開放的橋面及步道觀察河床。', source: waterfallPark },
  'wanggu-waterfall': { name: '望古瀑布', entry: '望古觀瀑步道入口', transport: '平溪線望古站下車後循步道指標前往，回程預留走回月台與等車時間。', source: pingxiWaterfalls },
  'lingjiao-waterfall': { name: '嶺腳瀑布', entry: '嶺腳聚落通往瀑布的開放步道', transport: '從平溪線嶺腳站進入聚落，在開放動線內走到瀑布觀景位置。', source: pingxiWaterfalls },
  'pingxi-old-street': { name: '平溪老街', entry: '平溪車站下方的平溪街', transport: '搭平溪線至平溪站，循出口走下老街；回程沿站口坡道回月台。', hours: '沿街商家各自公告營業時間。', source: 'https://newtaipei.travel/zh-tw/attractions/detail/110038' },
  'jingtong-old-street': { name: '菁桐老街', entry: '菁桐車站旁的街道', transport: '搭平溪線到終點菁桐站，步出站房即可接老街，沿街往 106 市道方向走到電子天燈館。', hours: '沿街商家各自公告營業時間。', source: 'https://newtaipei.travel/zh-tw/attractions/detail/110043' },
};

export const existingPlaceBySlug = new Map<string, PlaceDetails>(
  Object.entries(existing).map(([slug, place]) => [
    `nearby/${slug}`,
    {
      ...notes[slug],
      ...place,
      ...olderPlaceDetails[slug as keyof typeof olderPlaceDetails],
      district: '平溪',
      advice: notes[slug].precautions,
      map: mapsFor(`${place.name} 新北市平溪區`),
    },
  ]),
);

export const nearbyGuides: GuidePageData[] = places.map((place) => {
  const address = place.address ?? `新北市${place.district}區 · ${place.entry}`;
  const [arrival, ...walk] = place.route.replace(/。$/, '').replace(/，(?=先|再|下車後)/gu, '；').split('；');
  const steps = [arrival + '。', ...walk.map((step) => step + '。')];
  if (steps.length === 1) steps.push(place.visitTips);
  const details: PlaceDetails = {
    ...notes[place.slug],
    ...place,
    about: place.story,
    advice: place.visitTips,
    transport: arrival + '。',
    steps,
    photoSpots: [place.photoSpot, place.secondPhotoSpot],
    map: mapsFor(`${place.mapName ?? place.name} 新北市${place.district}區`),
  };
  const next = places.filter((candidate) =>
    candidate.district === place.district && candidate.slug !== place.slug
  ).sort((a, b) =>
    Math.hypot(a.lat - place.lat, a.lon - place.lon) -
    Math.hypot(b.lat - place.lat, b.lon - place.lon)
  ).slice(0, 3);

  return {
    slug: `nearby/${place.slug}`,
    sectionLabel: `${place.district} · ${place.kind}`,
    title: `${place.name}怎麼去｜入口、遊覽路線與拍照位置`,
    description: `${place.story} ${place.name}的入口、交通與參觀順序。`,
    h1: place.name,
    intro: place.story,
    question: `第一次到${place.name}怎麼走？`,
    answer: `把${place.entry}設為起點，預留 ${place.stay} 參觀。 ${place.hours ?? ""}`.trim(),
    updated: '2026-12-08',
    place: details,
    facts: [
      { label: '景點類型', value: place.kind },
      { label: '入口或參觀位置', value: place.entry },
      { label: '建議停留', value: place.stay },
    ],
    sections: [
      {
        title: '遊覽建議',
        paragraphs: [place.visitTips],
      },
      {
        title: `在${place.name}看什麼`,
        paragraphs: [place.observation],
      },
      {
        title: '交通方式與遊覽路線',
        paragraphs: [],
        steps,
      },
      {
        title: '拍照位置',
        paragraphs: [place.photoSpot, place.secondPhotoSpot],
      },
    ],
    faqs: [
      { q: `導航到${place.name}哪裡？`, a: `以${address}為抵達位置。若地圖有不只一個入口，依頁首所列的參觀位置安排。` },
      { q: `${place.name}要走多久？`, a: `建議停留 ${place.stay}。轉車、排隊和前往下一站的時間另外預留。` },
      { q: `${place.name}從哪裡拍照？`, a: place.photoSpot },
      { q: `抵達${place.name}後先往哪一段走？`, a: place.route },
      { q: place.localQuestion, a: place.localAnswer },
      ...(place.fee ? [{ q: `${place.name}的門票或體驗費用是多少？`, a: place.fee }] :
        next.slice(0, 1).map((candidate) => ({
          q: `逛完${place.name}還能接哪一站？`,
          a: `可接著安排${candidate.name}。先用下方周邊連結查入口與動線，再把移動時間加到行程。`,
        }))),
    ],
    related: [
      ...next.map((candidate) => ({ href: `/nearby/${candidate.slug}/`, label: candidate.name })),
      { href: '/nearby/', label: '查看完整周邊景點目錄' },
    ],
    sources: [
      { label: '新北市觀光旅遊網：景點資料與照片', href: place.source },
      ...(place.managerSource ? [{ label: '管理與開放公告', href: place.managerSource }] : []),
      { label: '臺鐵：時刻與轉乘查詢', href: 'https://www.railway.gov.tw/' },
    ],
  };
});
