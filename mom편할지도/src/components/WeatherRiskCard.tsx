/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, ShieldAlert, Wind, Droplets, ArrowRight } from 'lucide-react';
import { WeatherData } from '../types';

interface WeatherRiskCardProps {
  weather: WeatherData;
  onStartRoute: () => void;
  onQuickFind: () => void;
}

export const WeatherRiskCard: React.FC<WeatherRiskCardProps> = ({
  weather,
  onStartRoute,
  onQuickFind,
}) => {
  return (
    <div className="bg-white rounded-3xl p-5 border border-brand-light/60 shadow-[0_8px_24px_rgba(25,122,103,0.05)] space-y-4">
      {/* Top Warning Banner */}
      <div className="flex items-start space-x-3 bg-brand-orange/10 p-3.5 rounded-2xl border border-brand-orange/20">
        <ShieldAlert className="w-6 h-6 text-brand-orange shrink-0 mt-0.5 animate-pulse" />
        <div className="space-y-1">
          <div className="flex items-center space-x-1.5">
            <h4 className="text-sm font-bold text-brand-text">실시간 어린이 폭염 지수 [높음]</h4>
          </div>
          <p className="text-xs text-brand-subtext leading-relaxed">
            체감온도가 <span className="text-brand-orange font-bold">35℃</span>에 달해, 영유아의 열사병 예방을 위해 야외 이동을 최소화하고 그늘길 위주의 동선을 짜는 것을 적극 권장합니다.
          </p>
        </div>
      </div>

      {/* Grid of Weather Details */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-brand-sky/40 p-3 rounded-2xl text-center border border-brand-light/30">
          <p className="text-[10px] text-brand-subtext font-semibold mb-0.5">기온</p>
          <p className="text-base font-bold text-brand-deep">{weather.temp}℃</p>
        </div>
        <div className="bg-brand-orange/5 p-3 rounded-2xl text-center border border-brand-orange/10">
          <p className="text-[10px] text-brand-orange font-semibold mb-0.5">체감온도</p>
          <p className="text-base font-bold text-brand-orange">{weather.sensoryTemp}℃</p>
        </div>
        <div className="bg-brand-sky/40 p-3 rounded-2xl text-center border border-brand-light/30">
          <p className="text-[10px] text-brand-subtext font-semibold mb-0.5">습도</p>
          <p className="text-base font-bold text-brand-deep">{weather.humidity}%</p>
        </div>
      </div>

      {/* Short Summary Advice */}
      <p className="text-xs text-brand-subtext text-center font-medium leading-relaxed bg-brand-bg/50 py-2.5 px-4 rounded-xl">
        ☀️ “오늘은 그늘과 에어컨 실내 쉼터가 70% 이상 포함된 <strong>폭염안전 동선</strong>을 추천해 드립니다.”
      </p>

      {/* Action CTA Buttons */}
      <div className="space-y-2 pt-1">
        <button
          onClick={onStartRoute}
          className="w-full bg-brand-primary hover:bg-brand-deep text-white font-bold py-4 px-6 rounded-2xl shadow-lg shadow-brand-primary/10 hover:shadow-xl transition-all flex items-center justify-center space-x-2 text-sm"
        >
          <span>내게 맞는 맞춤 동선 찾기</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onQuickFind}
          className="w-full bg-brand-light/40 hover:bg-brand-light/70 text-brand-primary font-semibold py-3 px-6 rounded-2xl transition-all text-xs flex items-center justify-center space-x-1"
        >
          <span>화장실 · 수유실 · 유모차대여소 바로 찾기</span>
        </button>
      </div>
    </div>
  );
};
