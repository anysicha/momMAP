/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();

import express from 'express';
import { getLiveWeatherData, WeatherFetchError } from './weather-lib.js';

const app = express();
const PORT = process.env.WEATHER_PROXY_PORT || 8787;

app.get('/api/weather', async (req, res) => {
  try {
    const weather = await getLiveWeatherData(process.env.KMA_SERVICE_KEY);
    res.json(weather);
  } catch (err) {
    if (err instanceof WeatherFetchError) {
      return res.status(err.status).json({ error: err.message, body: err.body });
    }
    console.error('[weather-proxy] 기상청 API 요청 실패:', err);
    res.status(502).json({ error: '기상청 API 요청 중 오류가 발생했습니다' });
  }
});

app.listen(PORT, () => {
  console.log(`[weather-proxy] listening on http://localhost:${PORT}`);
});
