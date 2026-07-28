/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Info, Sun, Thermometer, ShieldAlert, X } from 'lucide-react';
import { WeatherData } from '../types';

interface HeaderProps {
  weather: WeatherData;
  onOpenQuickFind?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ weather, onOpenQuickFind }) => {
  const [showInfoModal, setShowInfoModal] = useState(false);

  return (
    <>
      <header className="bg-white border-b border-brand-light/40 px-4 py-3 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center justify-between">
          {/* Brand Logo & Slogan */}
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xl font-black text-brand-primary tracking-tight">
                MOM<span className="text-brand-deep font-medium">편할지도</span>
              </span>
              <span className="bg-brand-orange/10 text-brand-orange text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center space-x-0.5">
                <Sun className="w-2.5 h-2.5" />
                <span>폭염 특보</span>
              </span>
            </div>
            <p className="text-[10px] text-brand-subtext font-medium mt-0.5">
              아이와 걷는 가장 편안한 길
            </p>
          </div>

          {/* Quick Weather Capsule & Info Icon */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowInfoModal(true)}
              className="p-1.5 text-brand-subtext hover:text-brand-primary hover:bg-brand-light/50 rounded-full transition-colors"
              aria-label="안내 정보 보기"
            >
              <Info className="w-5 h-5" />
            </button>
            <div className="bg-brand-sky px-2.5 py-1 rounded-full border border-brand-light/40 flex items-center space-x-1">
              <Thermometer className="w-3.5 h-3.5 text-brand-orange" />
              <span className="text-xs font-semibold text-brand-deep">{weather.sensoryTemp}℃</span>
              <span className="w-1.5 h-1.5 bg-brand-red rounded-full animate-ping" />
            </div>
          </div>
        </div>
      </header>

      {/* Service Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 bg-brand-text/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl relative border border-brand-light">
            <button
              onClick={() => setShowInfoModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-brand-bg text-brand-subtext hover:text-brand-text"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2.5 text-brand-primary mb-3">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="font-bold text-lg text-brand-text">서비스 이용 안내</h3>
            </div>

            <div className="space-y-3.5 text-sm text-brand-subtext">
              <p className="leading-relaxed">
                <strong className="text-brand-text">‘MOM편할지도’</strong>는 폭염 속에서 영유아를 동반한 보호자가 서울어린이대공원을 안전하고 걱정 없이 탐방할 수 있도록 돕는 <strong className="text-brand-primary">AI 안전 보조 도구</strong>입니다.
              </p>
              <div className="bg-brand-light/30 p-3 rounded-2xl text-xs space-y-1 text-brand-deep">
                <p>💡 본 서비스는 의료 진단이나 치료 목적의 건강 예측 정보를 제공하지 않습니다.</p>
                <p>💡 공원 내 그늘막, 실내 쉼터, 수유실 등의 실시간 접근성과 열 피로도를 낮추기 위한 참고 지도로 활용해 주세요.</p>
              </div>
              <p className="text-xs">
                서울어린이대공원 공식 시설 DB 및 모의 보행 가중치 엔진을 기반으로 안전 경로를 구성합니다.
              </p>
            </div>

            <button
              onClick={() => setShowInfoModal(false)}
              className="w-full mt-5 bg-brand-primary hover:bg-brand-deep text-white font-semibold py-3 px-4 rounded-2xl transition-colors text-sm shadow-md shadow-brand-primary/10"
            >
              확인했습니다
            </button>
          </div>
        </div>
      )}
    </>
  );
};
