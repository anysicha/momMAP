/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getLiveWeatherData, WeatherFetchError } from '../server/weather-lib.js';

export default async function handler(req, res) {
  try {
    const weather = await getLiveWeatherData(process.env.KMA_SERVICE_KEY);
    res.status(200).json(weather);
  } catch (err) {
    if (err instanceof WeatherFetchError) {
      res.status(err.status).json({ error: err.message, body: err.body });
      return;
    }
    console.error('[api/weather] 기상청 API 요청 실패:', err);
    res.status(502).json({ error: '기상청 API 요청 중 오류가 발생했습니다' });
  }
}
