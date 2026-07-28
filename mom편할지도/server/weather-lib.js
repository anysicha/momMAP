/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// 서울어린이대공원 정문 좌표 (data.ts의 f-main-gate 기준)
const PARK_LAT = 37.549456;
const PARK_LON = 127.076288;

// 기상청 격자(nx, ny) 변환 — LCC DFS 투영 (기상청 공식 변환식)
function latLonToGrid(lat, lon) {
  const RE = 6371.00877;
  const GRID = 5.0;
  const SLAT1 = (30.0 * Math.PI) / 180.0;
  const SLAT2 = (60.0 * Math.PI) / 180.0;
  const OLON = (126.0 * Math.PI) / 180.0;
  const OLAT = (38.0 * Math.PI) / 180.0;
  const XO = 43;
  const YO = 136;

  const re = RE / GRID;
  const sn =
    Math.log(Math.cos(SLAT1) / Math.cos(SLAT2)) /
    Math.log(Math.tan(Math.PI * 0.25 + SLAT2 * 0.5) / Math.tan(Math.PI * 0.25 + SLAT1 * 0.5));
  const sf = (Math.pow(Math.tan(Math.PI * 0.25 + SLAT1 * 0.5), sn) * Math.cos(SLAT1)) / sn;
  const ro = (re * sf) / Math.pow(Math.tan(Math.PI * 0.25 + OLAT * 0.5), sn);

  const ra =
    (re * sf) / Math.pow(Math.tan(Math.PI * 0.25 + (lat * Math.PI) / 180.0 * 0.5), sn);
  let theta = (lon * Math.PI) / 180.0 - OLON;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  const nx = Math.floor(ra * Math.sin(theta) + XO + 0.5);
  const ny = Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);
  return { nx, ny };
}

// 초단기실황조회 base_time은 매시 40분 발표 → 40분 이전이면 전 시각 데이터 사용
function latestBaseDateTime() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
  if (now.getMinutes() < 40) {
    now.setHours(now.getHours() - 1);
  }
  const pad = (n) => String(n).padStart(2, '0');
  const base_date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const base_time = `${pad(now.getHours())}00`;
  return { base_date, base_time };
}

// 여름철 체감온도(습구온도 기반, 기상청 공식) — 27도 미만은 기온과 동일하게 처리
function computeSensoryTemp(ta, rh) {
  if (ta < 27) return Math.round(ta * 10) / 10;
  const tw =
    ta * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) +
    Math.atan(ta + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
    4.686035;
  const feel = -0.2442 + 0.55399 * tw + 0.45535 * ta - 0.0022 * tw * tw + 0.00278 * tw * ta + 3.0;
  return Math.round(feel * 10) / 10;
}

function heatRiskFromSensoryTemp(feel) {
  if (feel >= 35) return '매우높음';
  if (feel >= 33) return '높음';
  if (feel >= 31) return '보통';
  return '낮음';
}

function formatCurrentTimeKorean(date) {
  const hour24 = date.getHours();
  const period = hour24 < 12 ? '오전' : '오후';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${period} ${hour12}시 ${date.getMinutes()}분`;
}

class WeatherFetchError extends Error {
  constructor(status, message, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

// 기상청 초단기실황을 조회해 WeatherData 형태로 반환. 실패 시 WeatherFetchError를 던짐.
async function getLiveWeatherData(serviceKey) {
  if (!serviceKey) {
    throw new WeatherFetchError(500, 'KMA_SERVICE_KEY가 설정되지 않았습니다');
  }

  const { nx, ny } = latLonToGrid(PARK_LAT, PARK_LON);
  const { base_date, base_time } = latestBaseDateTime();

  const url = new URL('https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst');
  url.searchParams.set('serviceKey', serviceKey);
  url.searchParams.set('pageNo', '1');
  url.searchParams.set('numOfRows', '10');
  url.searchParams.set('dataType', 'JSON');
  url.searchParams.set('base_date', base_date);
  url.searchParams.set('base_time', base_time);
  url.searchParams.set('nx', String(nx));
  url.searchParams.set('ny', String(ny));

  const kmaRes = await fetch(url);
  const rawText = await kmaRes.text();

  let payload;
  try {
    payload = JSON.parse(rawText);
  } catch {
    throw new WeatherFetchError(
      502,
      '기상청 API가 JSON이 아닌 응답을 반환했습니다 (서비스키 확인 필요)',
      rawText.slice(0, 500)
    );
  }

  const header = payload?.response?.header;
  if (header?.resultCode !== '00') {
    throw new WeatherFetchError(502, `기상청 API 오류: ${header?.resultMsg || '알 수 없는 오류'}`);
  }

  const items = payload.response.body.items.item;
  const byCategory = Object.fromEntries(items.map((it) => [it.category, Number(it.obsrValue)]));

  const temp = byCategory.T1H;
  const humidity = byCategory.REH;
  const sensoryTemp = computeSensoryTemp(temp, humidity);

  return {
    temp,
    humidity,
    sensoryTemp,
    heatRisk: heatRiskFromSensoryTemp(sensoryTemp),
    currentTime: formatCurrentTimeKorean(new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }))),
  };
}

export { getLiveWeatherData, WeatherFetchError };
