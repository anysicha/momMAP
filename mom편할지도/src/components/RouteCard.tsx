/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Route } from '../types';
import { Sun, Trees, Compass, Heart, ShieldAlert, Sparkles, AlertTriangle } from 'lucide-react';

interface RouteCardProps {
  route: Route;
  isSelected: boolean;
  onSelect: () => void;
  onGoDetail: () => void;
}

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected,
  onSelect,
  onGoDetail,
}) => {
  const getSafetyBadge = () => {
    switch (route.heatSafetyLevel) {
      case '좋음':
        return (
          <span className="bg-brand-light text-brand-primary text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center space-x-0.5 border border-brand-primary/10">
            <span>좋음</span>
          </span>
        );
      case '보통':
        return (
          <span className="bg-brand-sky text-brand-deep text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center space-x-0.5 border border-brand-light">
            <span>보통</span>
          </span>
        );
      default:
        return (
          <span className="bg-brand-orange/10 text-brand-orange text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center space-x-0.5 border border-brand-orange/20">
            <AlertTriangle className="w-2.5 h-2.5" />
            <span>주의</span>
          </span>
        );
    }
  };

  return (
    <div
      onClick={onSelect}
      className={`p-5 rounded-3xl border-2 transition-all cursor-pointer relative space-y-4 text-left ${
        isSelected
          ? 'border-brand-primary bg-white shadow-lg shadow-brand-primary/5 scale-[1.01]'
          : 'border-brand-light/80 bg-white/75 hover:border-brand-light'
      }`}
    >
      {/* Badges row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          {route.routeType === 'heat_safety' && (
            <span className="bg-brand-primary text-white text-[10px] font-black px-2.5 py-0.8 rounded-lg flex items-center space-x-1">
              <Sparkles className="w-2.5 h-2.5 fill-white" />
              <span>AI 추천 최적</span>
            </span>
          )}
          <span className="text-sm font-extrabold text-brand-text">{route.routeName}</span>
        </div>
        {getSafetyBadge()}
      </div>

      {/* Grid statistics */}
      <div className="grid grid-cols-4 gap-2 border-y border-brand-light/40 py-3 text-center">
        <div>
          <span className="text-[9px] text-brand-subtext font-semibold block">시간</span>
          <strong className="text-sm font-black text-brand-text">
            {Math.floor(route.totalTime / 60) > 0 ? `${Math.floor(route.totalTime / 60)}h ` : ''}
            {route.totalTime % 60}m
          </strong>
        </div>
        <div>
          <span className="text-[9px] text-brand-subtext font-semibold block">이동거리</span>
          <strong className="text-sm font-black text-brand-text">{route.totalDistance}km</strong>
        </div>
        <div>
          <span className="text-[9px] text-brand-subtext font-semibold block">그늘/실내</span>
          <strong className="text-sm font-black text-brand-primary">{route.shadedIndoorRatio}%</strong>
        </div>
        <div>
          <span className="text-[9px] text-brand-subtext font-semibold block">보행 부담</span>
          <strong className={`text-sm font-black ${route.walkingBurden === '높음' ? 'text-brand-orange' : 'text-brand-deep'}`}>
            {route.walkingBurden}
          </strong>
        </div>
      </div>

      {/* Practical parameters details */}
      <div className="space-y-1.5 text-xs text-brand-subtext font-medium">
        <div className="flex items-center justify-between">
          <span className="flex items-center space-x-1">
            <Sun className="w-3.5 h-3.5 text-brand-orange" />
            <span>최대 햇빛 연속 노출:</span>
          </span>
          <strong className="text-brand-text font-bold">{route.maxOutdoorMinutes}분 이내</strong>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center space-x-1">
            <Trees className="w-3.5 h-3.5 text-brand-primary" />
            <span>경유 편의시설:</span>
          </span>
          <strong className="text-brand-text font-bold">
            화장실 {route.routeType === 'heat_safety' ? '2' : '1'}곳 · 수유실 {route.routeType === 'heat_safety' ? '1' : '0'}곳
          </strong>
        </div>
      </div>

      {/* AI Recommendation Reason */}
      <div className="bg-brand-sky/40 p-3.5 rounded-2xl border border-brand-light/20">
        <p className="text-xs text-brand-deep font-semibold leading-relaxed">
          💡 {route.recommendationReason}
        </p>
      </div>

      {/* CTA buttons inside card */}
      <div className="flex items-center space-x-2 pt-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onGoDetail();
          }}
          className="flex-1 py-2.5 bg-brand-light hover:bg-brand-primary/10 text-brand-primary font-bold text-xs rounded-xl transition-all border border-brand-primary/10"
        >
          경로 세부 보기
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className={`flex-1 py-2.5 font-bold text-xs rounded-xl transition-all ${
            isSelected
              ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/10'
              : 'bg-brand-bg hover:bg-brand-light/30 text-brand-subtext'
          }`}
        >
          이 동선으로 선택
        </button>
      </div>
    </div>
  );
};
