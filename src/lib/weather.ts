// 十分瀑布天氣資料層（Server 端）
// 使用 Open-Meteo 天氣 API（https://open-meteo.com）。
// 在 Astro `output: 'server'` 模式下，此模組由伺服器（Cloudflare Workers）執行，
// 並透過 Cloudflare Cache API 快取回應，避免每次頁面請求都向 Open-Meteo 索取資料。

export const WEATHER_LAT = 25.0489609;
export const WEATHER_LON = 121.7874508;
export const WEATHER_TZ = 'Asia/Taipei';
export const FORECAST_DAYS = 7;

/** 快取 TTL：30 分鐘，避免過度頻繁向外部天氣服務重複請求。 */
const CACHE_TTL_SECONDS = 1800;
/** 外部請求硬性逾時（毫秒）。 */
const WEATHER_TIMEOUT_MS = 4500;
const API_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

export interface WeatherNow {
  /** Asia/Taipei 本地時間，ISO 格式（例：2026-09-02T14:30） */
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
}

export interface WeatherDay {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipProb: number;
  uvIndex: number;
}

export interface WeatherData {
  now: WeatherNow;
  daily: WeatherDay[];
}

/** Cloudflare Cache API 的最小型別描述，避免硬相依於 workers 型別套件。 */
export interface WeatherContext {
  waitUntil(promise: Promise<unknown>): void;
}

export interface CacheLike {
  default?: {
    match(request: RequestInfo): Promise<Response | undefined>;
    put(request: RequestInfo, response: Response): Promise<void>;
  };
}

interface OpenMeteoCurrent {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
}

interface OpenMeteoDaily {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: number[];
  uv_index_max: number[];
}

interface OpenMeteoResponse {
  current?: OpenMeteoCurrent;
  daily?: OpenMeteoDaily;
}

function buildRequestUrl(): string {
  const u = new URL(API_ENDPOINT);
  u.searchParams.set('latitude', String(WEATHER_LAT));
  u.searchParams.set('longitude', String(WEATHER_LON));
  u.searchParams.set('timezone', WEATHER_TZ);
  u.searchParams.set('forecast_days', String(FORECAST_DAYS));
  u.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
  );
  u.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max',
  );
  return u.toString();
}

export function normalize(raw: unknown): WeatherData {
 const payload=raw as OpenMeteoResponse,c=payload?.current,d=payload?.daily;if(!c||!d)throw Error('Incomplete forecast');
 const num=(v:unknown,min:number,max:number)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw Error('Invalid weather value');return v};
 const codes=new Set([0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,99]);const code=(v:number)=>{if(!codes.has(v))throw Error('Invalid weather code');return v};
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:WEATHER_TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 if(typeof c.time!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(c.time)||c.time.slice(0,10)!==today)throw Error('Invalid current date');const stamp=Date.parse(c.time+'+08:00'),age=Date.now()-stamp;if(!Number.isFinite(stamp)||age>3*3600000||age< -15*60000)throw Error('Stale forecast');
 const keys=['time','weather_code','temperature_2m_max','temperature_2m_min','precipitation_probability_max','uv_index_max'] as const;if(keys.some(k=>!Array.isArray(d[k])||d[k].length!==FORECAST_DAYS))throw Error('Incomplete forecast days');
 const daily=d.time.map((date,i)=>{if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||(i===0?date!==today:Date.parse(date)-Date.parse(d.time[i-1])!==86400000))throw Error('Invalid forecast date');const max=num(d.temperature_2m_max[i],-100,65),min=num(d.temperature_2m_min[i],-100,65);if(min>max)throw Error('Inverted range');return{date,weatherCode:code(d.weather_code[i]),tempMax:Math.round(max),tempMin:Math.round(min),precipProb:num(d.precipitation_probability_max[i],0,100),uvIndex:num(d.uv_index_max[i],0,50)}});
 if(c.is_day!==0&&c.is_day!==1)throw Error('Invalid daylight');
 return{now:{time:c.time,temperature:Math.round(num(c.temperature_2m,-100,65)),apparentTemperature:Math.round(num(c.apparent_temperature,-120,80)),humidity:num(c.relative_humidity_2m,0,100),precipitation:num(c.precipitation,0,500),windSpeed:num(c.wind_speed_10m,0,500),weatherCode:code(c.weather_code),isDay:c.is_day===1},daily};
}

/** Native SSR/server-island data. Invalid cache never becomes a successful forecast. */
export async function getWeather(caches?: CacheLike, context?: WeatherContext): Promise<WeatherData|null> {
 const url=buildRequestUrl(),store=caches?.default ?? (globalThis as unknown as {caches?:CacheLike}).caches?.default; if(store)try{const hit=await store.match(url);if(hit)return normalize(await hit.json())}catch{}
 const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const data=await Promise.race([ (async()=>{const res=await fetch(url,{headers:{accept:'application/json'},signal:controller.signal});if(!res.ok)throw Error('Provider unavailable');const raw=await res.json();const parsed=normalize(raw);if(store){const write=Promise.resolve().then(()=>store.put(url,new Response(JSON.stringify(raw),{headers:{'content-type':'application/json','cache-control':`public,max-age=${CACHE_TTL_SECONDS}`}}))).catch(()=>{});try{context?.waitUntil(write)}catch{} }return parsed})(),new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Weather timeout'))},WEATHER_TIMEOUT_MS)})]);return data;
 }catch{return null}finally{if(timer)clearTimeout(timer)}
}

// WMO Weather interpretation codes（https://open-meteo.com/en/docs 附對照表）
export function weatherCodeToZh(code: number): string {
  if (code === 0) return '晴朗';
  if (code === 1) return '大致晴朗';
  if (code === 2) return '多雲';
  if (code === 3) return '陰天';
  if (code >= 45 && code <= 48) return '有霧';
  if (code >= 51 && code <= 57) return '毛毛雨';
  if (code >= 61 && code <= 67) return '降雨';
  if (code >= 71 && code <= 77) return '降雪';
  if (code >= 80 && code <= 82) return '陣雨';
  if (code >= 85 && code <= 86) return '陣雪';
  if (code === 95) return '雷雨';
  if (code >= 96 && code <= 99) return '雷雨伴冰雹';
  return '天氣多變';
}

export type WeatherIconKey =
  | 'sun'
  | 'cloudSun'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'shower'
  | 'snow'
  | 'thunder';

export function weatherCodeToIconKey(code: number): WeatherIconKey {
  if (code === 0 || code === 1) return 'sun';
  if (code === 2) return 'cloudSun';
  if (code === 3) return 'cloud';
  if (code >= 45 && code <= 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code >= 61 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 80 && code <= 82) return 'shower';
  if (code >= 85 && code <= 86) return 'snow';
  if (code >= 95) return 'thunder';
  return 'cloud';
}
