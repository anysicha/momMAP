/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, Tent, Trees, Droplets, MapPin, ChevronRight, HelpCircle } from 'lucide-react';
import { Route, BriefingInfo, Facility } from '../types';
import { getFacilityById } from '../data';

interface PracticalBriefingCardProps {
  route: Route;
  currentStepIndex: number;
  totalSteps: number;
  briefing: BriefingInfo;
  onNextStep: () => void;
  onPrevStep: () => void;
  onReplan: () => void;
  onShowDemoAlert: () => void;
}

export const PracticalBriefingCard: React.FC<PracticalBriefingCardProps> = ({
  route,
  currentStepIndex,
  totalSteps,
  briefing,
  onNextStep,
  onPrevStep,
  onReplan,
  onShowDemoAlert,
}) => {
  // Get active and next facilities
  const currentFacId = route.includedFacilities[Math.min(currentStepIndex, route.includedFacilities.length - 1)];
  const currentFac = getFacilityById(currentFacId);

  const nextFacId = route.includedFacilities[Math.min(currentStepIndex + 1, route.includedFacilities.length - 1)];
  const nextFac = getFacilityById(nextFacId);

  // Determine environment icon & label
  const getEnvBadge = () => {
    switch (briefing.environmentType) {
      case 'indoor':
        return {
          icon: <Tent className="w-3.5 h-3.5 text-blue-500" />,
          label: '에어컨 냉방 실내',
          color: 'bg-blue-50 text-blue-600 border-blue-100',
        };
      case 'shaded':
        return {
          icon: <Trees className="w-3.5 h-3.5 text-brand-primary" />,
          label: '쾌적한 나무 그늘길',
          color: 'bg-brand-light text-brand-primary border-brand-primary/10',
        };
      default:
        return {
          icon: <Compass className="w-3.5 h-3.5 text-brand-orange" />,
          label: '직사광 노출 햇빛길',
          color: 'bg-brand-orange/10 text-brand-orange border-brand-orange/20',
        };
    }
  };

  const badge = getEnvBadge();

  return (
    <div className="bg-white rounded-3xl p-5 border border-brand-light shadow-[0_8px_32px_rgba(25,122,103,0.06)] space-y-4">
      {/* Top Waypoint Navigation Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="bg-brand-primary text-white text-xs font-bold px-2.5 py-0.8 rounded-full">
            안내 {currentStepIndex + 1} / {totalSteps}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color} flex items-center space-x-1`}>
            {badge.icon}
            <span>{badge.label}</span>
          </span>
        </div>
        {/* Sim Demo Trigger Button for Judges */}
        <button
          onClick={onShowDemoAlert}
          className="bg-brand-orange/10 hover:bg-brand-orange/20 text-brand-orange text-[10px] font-extrabold px-2.5 py-1 rounded-lg border border-brand-orange/20 animate-pulse"
        >
          🚨 폭염 비상 데모
        </button>
      </div>

      {/* Main Description Block */}
      <div className="space-y-1.5">
        <div className="text-xs text-brand-subtext font-medium flex items-center space-x-1">
          <MapPin className="w-3.5 h-3.5 text-brand-primary" />
          <span>다음 장소:</span>
          <strong className="text-brand-text font-semibold">{briefing.nextDestination}</strong>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-xl font-black text-brand-text">약 {briefing.minutesLeft}분</span>
          <span className="text-xs text-brand-subtext">남음 ({briefing.distanceLeft}km)</span>
        </div>

        {/* AI Practical Briefing Box */}
        <div className="bg-brand-sky/40 p-4 rounded-2xl border border-brand-light/30">
          <div className="flex items-center space-x-1.5 mb-1.5">
            <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-md">
              AI 실용 브리핑
            </span>
            {currentFac?.operatingHours && (
              <span className="text-[10px] text-brand-subtext">운영: {currentFac.operatingHours}</span>
            )}
          </div>
          <p className="text-xs text-brand-text font-medium leading-relaxed">
            {nextFac
              ? `“${nextFac.name}까지 가는 길은 대부분 ${badge.label}로 설계되었습니다. ${
                  briefing.hasToiletNearby ? '이동 중 3분 거리에 화장실과 유모차 접근이 가능한 화장실이 준비되어 있습니다.' : ''
                } 다음 정거장인 ${route.waypoints[Math.min(currentStepIndex + 2, route.waypoints.length - 1)] || '종착지'} 부근에서 시원한 실내 에어컨 휴식을 취하실 수 있어요.”`
              : '“동선을 원활하게 완수했습니다. 유모차 대여소를 반납하시거나 출구로 맘 편하게 귀가하실 수 있도록 안전하게 연결합니다.”'}
          </p>
        </div>
      </div>

      {/* Navigation Steppers */}
      <div className="flex items-center space-x-2.5">
        <button
          onClick={onPrevStep}
          disabled={currentStepIndex === 0}
          className="px-4 py-3.5 bg-brand-bg hover:bg-brand-light/30 text-brand-subtext font-bold text-xs rounded-2xl border border-brand-light/60 transition-all disabled:opacity-30 disabled:pointer-events-none"
        >
          이전
        </button>

        <button
          onClick={onNextStep}
          className="flex-1 py-3.5 bg-brand-primary hover:bg-brand-deep text-white font-extrabold text-xs rounded-2xl transition-all shadow-lg shadow-brand-primary/10 flex items-center justify-center space-x-1"
        >
          <span>{currentStepIndex === totalSteps - 1 ? '방문 완료' : '다음 단계 안내'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Secondary Actions */}
      <div className="flex justify-center pt-1">
        <button
          onClick={onReplan}
          className="text-[11px] text-brand-primary font-bold hover:underline"
        >
          동선 조건 수정 및 다시 찾기
        </button>
      </div>
    </div>
  );
};
