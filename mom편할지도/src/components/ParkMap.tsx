/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trees, Sun, Thermometer, MapPin, Eye, EyeOff } from 'lucide-react';
import { Facility, Route } from '../types';
import { mockFacilities } from '../data';

interface ParkMapProps {
  selectedRoute?: Route;
  currentStepIndex: number;
  highlightedFacilityId?: string;
  isDemoEmergencyActive?: boolean;
}

export const ParkMap: React.FC<ParkMapProps> = ({
  selectedRoute,
  currentStepIndex,
  highlightedFacilityId,
  isDemoEmergencyActive = false,
}) => {
  // Category map icons
  const categoryIcons: Record<string, string> = {
    entrance: '🚪',
    animal: '🦁',
    plant: '🌴',
    playground: '🎢',
    experience: '🎨',
    performance: '🎻',
    walk: '🌳',
    toilet: '🚽',
    nursery: '🍼',
    stroller: '👶',
    shop: '🥤',
    water: '💧',
    indoor_rest: '❄️',
  };

  // Map Filter Options
  const [showToilets, setShowToilets] = useState(true);
  const [showNurseries, setShowNurseries] = useState(true);
  const [showShade, setShowShade] = useState(true);
  const [showFood, setShowFood] = useState(true);

  // Filter facilities based on checkboxes
  const visibleFacilities = mockFacilities.filter((fac) => {
    if (fac.category === 'toilet') return showToilets;
    if (fac.category === 'nursery') return showNurseries;
    if (fac.category === 'shop' || fac.category === 'water') return showFood;
    // Core destinations (entrance, animal, plant, experience, performance, playground) always visible
    return true;
  });

  // Calculate coordinates of route waypoints
  const getRouteWaypointsPoints = (): { x: number; y: number; name: string; id: string }[] => {
    if (!selectedRoute) return [];
    return selectedRoute.includedFacilities
      .map((id) => {
        const fac = mockFacilities.find((f) => f.id === id);
        return fac ? { x: fac.x, y: fac.y, name: fac.name, id: fac.id } : null;
      })
      .filter((p): p is { x: number; y: number; name: string; id: string } => p !== null);
  };

  const waypoints = getRouteWaypointsPoints();

  // Create SVG path string for the route
  const getRoutePathString = (): string => {
    if (waypoints.length === 0) return '';
    return waypoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 4} ${p.y * 4}`).join(' ');
  };

  // Get current pulsing position of user
  const currentUserPos = (): { x: number; y: number } | null => {
    if (waypoints.length === 0) return { x: 15, y: 85 }; // Default start
    const index = Math.min(currentStepIndex, waypoints.length - 1);
    return waypoints[index] ? { x: waypoints[index].x, y: waypoints[index].y } : null;
  };

  const userPos = currentUserPos();

  return (
    <div className="bg-white rounded-3xl p-4 border border-brand-light shadow-[0_4px_24px_rgba(25,122,103,0.03)] space-y-3.5">
      {/* Map Interactive Filters */}
      <div className="flex flex-wrap gap-2 items-center bg-brand-bg/50 p-2.5 rounded-2xl border border-brand-light/30">
        <span className="text-[10px] text-brand-subtext font-bold uppercase shrink-0">지도 필터:</span>
        <button
          onClick={() => setShowToilets(!showToilets)}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all border flex items-center space-x-1 ${
            showToilets
              ? 'bg-brand-primary text-white border-brand-primary'
              : 'bg-white text-brand-subtext border-brand-light'
          }`}
        >
          <span>🚽 화장실</span>
        </button>

        <button
          onClick={() => setShowNurseries(!showNurseries)}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all border flex items-center space-x-1 ${
            showNurseries
              ? 'bg-brand-primary text-white border-brand-primary'
              : 'bg-white text-brand-subtext border-brand-light'
          }`}
        >
          <span>🍼 수유실</span>
        </button>

        <button
          onClick={() => setShowFood(!showFood)}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all border flex items-center space-x-1 ${
            showFood
              ? 'bg-brand-primary text-white border-brand-primary'
              : 'bg-white text-brand-subtext border-brand-light'
          }`}
        >
          <span>🥤 매점/음수</span>
        </button>

        <button
          onClick={() => setShowShade(!showShade)}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all border flex items-center space-x-1 ${
            showShade
              ? 'bg-brand-primary text-white border-brand-primary'
              : 'bg-white text-brand-subtext border-brand-light'
          }`}
        >
          <span>🌳 그늘길</span>
        </button>
      </div>

      {/* SVG Canvas Map Area */}
      <div className="relative border border-brand-light/60 rounded-2xl bg-sky-50/20 overflow-hidden shadow-inner aspect-[4/3] w-full">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* DEFINITIONS FOR GRADIENTS AND PATTERNS */}
          <defs>
            {/* Tree Forest pattern */}
            <pattern id="forest-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="2" fill="#E8F6F1" />
              <circle cx="15" cy="15" r="3" fill="#E8F6F1" />
            </pattern>
            {/* Pulsing glow filters */}
            <filter id="glow-user" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* 1. FOREST LANDSCAPE BACKDROPS */}
          <rect width="400" height="300" fill="#F4FAF7" />
          <path d="M 0 0 Q 150 120 0 300 Z" fill="url(#forest-pattern)" opacity="0.7" />
          <path d="M 400 0 Q 250 180 400 300 Z" fill="url(#forest-pattern)" opacity="0.6" />

          {/* 2. PARK WATER BODIES / LAKES */}
          {/* Rainbow fountain pond */}
          <circle cx="140" cy="110" r="22" fill="#D5EFF5" stroke="#BFECF5" strokeWidth="2" />
          <circle cx="140" cy="110" r="14" fill="#E8F6FA" />
          <text x="140" y="113" textAnchor="middle" fill="#58909E" fontSize="8" fontWeight="bold">무지개 분수</text>

          {/* Green Shade Canopy Overlay */}
          {showShade && (
            <>
              {/* Central Shade Canopy */}
              <path
                d="M 120 180 Q 180 150 240 190 Q 280 230 220 250 Q 160 260 120 180 Z"
                fill="#197A67"
                opacity="0.12"
              />
              <text x="180" y="210" fill="#11584C" fontSize="8" fontWeight="bold" opacity="0.6">🌳 자연 숲그늘 구역</text>
            </>
          )}

          {/* 3. CORE PARK WALKWAYS (Simplified Road network) */}
          <path
            d="M 60 240 Q 110 200 160 220 T 260 210 T 340 60"
            fill="none"
            stroke="#E3EAE6"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 80 320 L 110 200 L 220 180 L 260 300"
            fill="none"
            stroke="#E3EAE6"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* 4. CHOSEN ACTIVE ROUTE LINE PATH (Highly detailed) */}
          {selectedRoute && (
            <>
              {/* Underlay glow */}
              <path
                d={getRoutePathString()}
                fill="none"
                stroke={isDemoEmergencyActive ? '#F28C3C' : '#197A67'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.2"
              />
              {/* Actual route path line */}
              <path
                d={getRoutePathString()}
                fill="none"
                stroke={isDemoEmergencyActive ? '#D84A4A' : '#197A67'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={isDemoEmergencyActive ? '5,5' : 'none'}
              />
            </>
          )}

          {/* 5. INDIVIDUAL WAYPOINT STOPS SEQUENCE NUMBERS */}
          {selectedRoute &&
            waypoints.map((wp, idx) => (
              <circle
                key={`wp-node-${wp.id}`}
                cx={wp.x * 4}
                cy={wp.y * 4}
                r="7"
                fill="#FFFFFF"
                stroke="#197A67"
                strokeWidth="2"
              />
            ))}
          {selectedRoute &&
            waypoints.map((wp, idx) => (
              <text
                key={`wp-text-${wp.id}`}
                x={wp.x * 4}
                y={wp.y * 4 + 2.5}
                textAnchor="middle"
                fill="#197A67"
                fontSize="7"
                fontWeight="black"
              >
                {idx + 1}
              </text>
            ))}

          {/* 6. PARK FACILITIES POIs */}
          {visibleFacilities.map((fac) => {
            const isHighlighted = highlightedFacilityId === fac.id;
            const size = isHighlighted ? 18 : 12;

            return (
              <g
                key={fac.id}
                transform={`translate(${fac.x * 4 - size / 2}, ${fac.y * 4 - size / 2})`}
                className="cursor-pointer"
              >
                {/* Background badge circle */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={size / 2 + (isHighlighted ? 4 : 2)}
                  fill={isHighlighted ? '#F28C3C' : '#FFFFFF'}
                  stroke={isHighlighted ? '#FFFFFF' : fac.indoor ? '#4A90E2' : '#197A67'}
                  strokeWidth={isHighlighted ? 2 : 1.2}
                  className={isHighlighted ? 'animate-bounce' : ''}
                />
                {/* Emoji/icon representation */}
                <text
                  x={size / 2}
                  y={size / 2 + (isHighlighted ? 3.5 : 3.5)}
                  textAnchor="middle"
                  fontSize={isHighlighted ? '10' : '8'}
                >
                  {categoryIcons[fac.category] || '📍'}
                </text>

                {/* Labelling */}
                <text
                  x={size / 2}
                  y={size + (isHighlighted ? 10 : 8)}
                  textAnchor="middle"
                  fill="#1D2A28"
                  fontSize="7"
                  fontWeight="bold"
                  className="bg-white"
                  opacity="0.9"
                >
                  {fac.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* 7. CURRENT SIMULATED USER PULSING DOT */}
          {userPos && (
            <g transform={`translate(${userPos.x * 4}, ${userPos.y * 4})`}>
              {/* Pulsing ring */}
              <circle
                r="16"
                fill="#4A90E2"
                opacity="0.25"
                className="animate-ping"
              />
              <circle
                r="8"
                fill="#FFFFFF"
                stroke="#4A90E2"
                strokeWidth="2"
                filter="url(#glow-user)"
              />
              <circle r="4.5" fill="#4A90E2" />
            </g>
          )}
        </svg>

        {/* Floating Danger indicators in case of emergency */}
        {isDemoEmergencyActive && (
          <div className="absolute top-3 right-3 bg-brand-red/90 text-white text-[9.5px] font-black px-2.5 py-1.5 rounded-xl flex items-center space-x-1 animate-pulse shadow-md">
            <Sun className="w-3 h-3 text-brand-yellow" />
            <span>중앙 광장 폭염 위험 구역 발생!</span>
          </div>
        )}
      </div>

      {/* Map Legends */}
      <div className="grid grid-cols-2 gap-2 text-[10px] text-brand-subtext font-semibold border-t border-brand-light/40 pt-3">
        <div className="flex items-center space-x-1.5">
          <span className="w-4 h-1 bg-brand-primary rounded-full inline-block" />
          <span>폭염안전 정기 동선</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-4 h-1 bg-brand-red rounded-full inline-block stroke-dasharray" />
          <span>직사광 햇빛길 (폭염 노출)</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 bg-brand-light rounded-md border border-brand-primary/10 inline-block text-center text-[7.5px] leading-3">❄️</span>
          <span>에어컨 실내 냉방 쉼터</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 bg-brand-sky rounded-md border border-brand-light inline-block text-center text-[7.5px] leading-3">🌳</span>
          <span>자연 나무 그늘숲 통로</span>
        </div>
      </div>
    </div>
  );
};
