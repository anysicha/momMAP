/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Compass, HelpCircle, Flame, Star, Check, Sparkles, MapPin, Search } from 'lucide-react';
import { mockFacilities } from '../data';
import { Facility, FacilityCategory } from '../types';

interface QuickFacilitiesProps {
  onStartGuidanceToFacility: (facility: Facility) => void;
}

export const QuickFacilities: React.FC<QuickFacilitiesProps> = ({
  onStartGuidanceToFacility,
}) => {
  const [activeCategory, setActiveCategory] = useState<FacilityCategory | 'all'>('toilet');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryMap: { id: FacilityCategory | 'all'; label: string; icon: string }[] = [
    { id: 'toilet', label: '화장실', icon: '🚽' },
    { id: 'nursery', label: '수유실', icon: '🍼' },
    { id: 'stroller', label: '유모차대여', icon: '👶' },
    { id: 'shop', label: '매점·식품', icon: '🍪' },
    { id: 'water', label: '음수대', icon: '💧' },
    { id: 'indoor_rest', label: '실내대기', icon: '❄️' },
    { id: 'all', label: '전체시설', icon: '🗺️' },
  ];

  // Calculate approximate distance from Main Gate (15, 85) to showcase real-time search
  const currentSimulatedX = 22;
  const currentSimulatedY = 78;

  const getDistanceAndMinutes = (fac: Facility) => {
    const dx = fac.x - currentSimulatedX;
    const dy = fac.y - currentSimulatedY;
    const euclidean = Math.sqrt(dx * dx + dy * dy);
    // Let's scale: 1 coord unit approx 12 meters
    const distanceMeters = Math.round(euclidean * 12);
    // Avg walking speed with child/stroller: 1 min per 50 meters
    const minutes = Math.max(1, Math.round(distanceMeters / 50));
    return {
      distanceMeters,
      minutes,
    };
  };

  const filteredFacilities = mockFacilities
    .filter((fac) => {
      if (activeCategory !== 'all' && fac.category !== activeCategory) return false;
      if (searchQuery) {
        return fac.name.includes(searchQuery) || fac.description.includes(searchQuery);
      }
      return true;
    })
    .map((fac) => {
      const stats = getDistanceAndMinutes(fac);
      return {
        ...fac,
        distance: stats.distanceMeters,
        minutes: stats.minutes,
      };
    })
    .sort((a, b) => a.distance - b.distance);

  return (
    <div className="bg-white rounded-3xl p-5 border border-brand-light shadow-[0_8px_30px_rgba(25,122,103,0.04)] space-y-5">
      {/* Search Input */}
      <div className="space-y-1.5">
        <h3 className="text-lg font-black text-brand-text tracking-tight">어떤 시설을 찾고 있나요?</h3>
        <p className="text-xs text-brand-subtext">
          현재 보호자님 위치에서 가장 가깝고 유모차가 접근 가능한 시설 순으로 정렬됩니다.
        </p>

        <div className="relative mt-2.5">
          <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-brand-subtext" />
          <input
            type="text"
            placeholder="수유실, 놀이터, 화장실 등 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-brand-bg pl-10 pr-4 py-3 text-sm rounded-2xl border border-brand-light/40 focus:outline-none focus:border-brand-primary font-medium"
          />
        </div>
      </div>

      {/* Horizontal Tabs */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
        {categoryMap.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setActiveCategory(cat.id);
              setSearchQuery('');
            }}
            className={`px-4 py-2.5 rounded-full text-xs font-bold shrink-0 transition-all border flex items-center space-x-1 ${
              activeCategory === cat.id
                ? 'bg-brand-primary text-white border-brand-primary shadow-sm shadow-brand-primary/10'
                : 'bg-brand-bg text-brand-subtext border-brand-light/60 hover:bg-brand-light/30'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* List of Facilities */}
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {filteredFacilities.length > 0 ? (
          filteredFacilities.map((fac, idx) => (
            <div
              key={fac.id}
              className={`p-4 rounded-2xl border transition-all ${
                idx === 0
                  ? 'border-brand-primary bg-brand-light/20 shadow-xs'
                  : 'border-brand-light/80 hover:border-brand-light bg-brand-bg/40'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-1.5">
                    {idx === 0 && (
                      <span className="bg-brand-primary text-white text-[9px] font-black px-1.5 py-0.5 rounded-sm">
                        가장 가깝고 편리
                      </span>
                    )}
                    <h4 className="text-sm font-extrabold text-brand-text">{fac.name}</h4>
                  </div>
                  <p className="text-xs text-brand-subtext mt-1.5 leading-relaxed">
                    {fac.description}
                  </p>
                </div>

                {/* Simulated distance & walking time */}
                <div className="text-right shrink-0 ml-3">
                  <span className="text-brand-primary text-sm font-black block">약 {fac.minutes}분</span>
                  <span className="text-[10px] text-brand-subtext font-semibold">{fac.distance}m</span>
                </div>
              </div>

              {/* Badges of constraints */}
              <div className="flex items-center space-x-2 mt-3 text-[10px] font-bold">
                <span className={`px-2 py-0.5 rounded-md ${fac.strollerAccessible ? 'bg-brand-light text-brand-primary' : 'bg-brand-orange/10 text-brand-orange'}`}>
                  👶 {fac.strollerAccessible ? '유모차 통행 가능' : '계단 주의'}
                </span>
                <span className={`px-2 py-0.5 rounded-md ${fac.indoor ? 'bg-blue-50 text-blue-500' : 'bg-brand-orange/10 text-brand-orange'}`}>
                  {fac.indoor ? '❄️ 에어컨 실내 쉼터' : '☀️ 야외 구간'}
                </span>
                <span className="text-brand-subtext">🕐 {fac.operatingHours}</span>
              </div>

              {/* Action Button */}
              <div className="flex justify-end mt-3 border-t border-brand-light/40 pt-2.5">
                <button
                  onClick={() => onStartGuidanceToFacility(fac)}
                  className="bg-brand-primary hover:bg-brand-deep text-white text-[11px] font-black px-4 py-2 rounded-xl transition-colors flex items-center space-x-1"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>이 시설로 빠른 길 안내 시작</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-brand-subtext text-xs">
            해당 조건의 시설을 찾지 못했습니다. 다른 카테고리를 선택해 보세요.
          </div>
        )}
      </div>
    </div>
  );
};
