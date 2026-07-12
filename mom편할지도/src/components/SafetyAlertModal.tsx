/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, ShieldCheck, ThermometerSun, X, Check } from 'lucide-react';

interface SafetyAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAcceptSafetyRoute: () => void;
}

export const SafetyAlertModal: React.FC<SafetyAlertModalProps> = ({
  isOpen,
  onClose,
  onAcceptSafetyRoute,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-brand-text/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-brand-red/20 relative animate-in fade-in zoom-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full text-brand-subtext hover:bg-brand-bg hover:text-brand-text"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon & Header */}
        <div className="flex items-center space-x-2.5 text-brand-red mb-4">
          <div className="bg-brand-red/10 p-2 rounded-2xl">
            <AlertTriangle className="w-6 h-6 text-brand-red animate-bounce" />
          </div>
          <div>
            <span className="text-[10px] bg-brand-red/10 text-brand-red font-bold px-2 py-0.5 rounded-full uppercase">Emergency Alert</span>
            <h3 className="font-extrabold text-lg text-brand-text">폭염 위험이 높아졌어요!</h3>
          </div>
        </div>

        {/* Alert Details */}
        <div className="space-y-4">
          <div className="text-sm text-brand-subtext leading-relaxed">
            <p>
              현재 기상 관측 결과 체감온도가 <span className="text-brand-red font-bold">36℃</span>로 급상승했으며, 대공원 남부 광장에 <strong className="text-brand-text">15분 이상 무그늘 야외 노출</strong>이 우려됩니다.
            </p>
          </div>

          {/* Alternative Suggestion Box */}
          <div className="bg-brand-sky p-4 rounded-2xl border border-brand-primary/20 space-y-3">
            <div className="flex items-center space-x-1.5 text-brand-primary">
              <ShieldCheck className="w-5 h-5 font-bold" />
              <h4 className="text-xs font-bold">대안: 실내 안전 경로 추천</h4>
            </div>
            <p className="text-xs text-brand-deep leading-relaxed">
              &ldquo;4분 거리의 <strong className="text-brand-primary">무지개 유리온실 쉼터</strong>를 경유하여 열기를 식혀가는 동선으로 변경할까요?&rdquo;
            </p>

            {/* Comparison Metrics */}
            <div className="border-t border-brand-primary/10 pt-2 space-y-1.5 text-xs text-brand-subtext">
              <div className="flex items-center justify-between">
                <span>⏱️ 예상 시간</span>
                <span className="font-semibold text-brand-deep">현재 경로보다 5분 추가</span>
              </div>
              <div className="flex items-center justify-between">
                <span>🌳 무그늘 직사광선 노출</span>
                <span className="font-semibold text-brand-primary">300m 감소</span>
              </div>
              <div className="flex items-center justify-between">
                <span>❄️ 에어컨 실내 쉼터</span>
                <span className="font-semibold text-brand-primary">1곳 추가 경유</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <button
            onClick={onClose}
            className="bg-brand-bg hover:bg-brand-light/30 text-brand-subtext font-semibold py-3.5 px-4 rounded-2xl text-xs transition-all border border-brand-light/60"
          >
            현재 경로 유지
          </button>
          <button
            onClick={onAcceptSafetyRoute}
            className="bg-brand-red hover:bg-brand-red/90 text-white font-bold py-3.5 px-4 rounded-2xl text-xs transition-all shadow-md shadow-brand-red/10 flex items-center justify-center space-x-1"
          >
            <Check className="w-4 h-4" />
            <span>안전 경로로 변경</span>
          </button>
        </div>
      </div>
    </div>
  );
};
