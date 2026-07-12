/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Route, Map, Award, ClipboardList } from 'lucide-react';
import { AppScreen } from '../types';

interface BottomNavigationProps {
  activeScreen: AppScreen;
  onScreenChange: (screen: AppScreen) => void;
  hasActiveRoute: boolean;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeScreen,
  onScreenChange,
  hasActiveRoute,
}) => {
  // Determine active tab category
  // Tab 1: "맞춤동선" (START, PREF_DEMOGRAPHICS, PREF_INTERESTS, LOADING, ROUTE_COMPARISON)
  // Tab 2: "공원지도" (QUICK_FIND, MAP_GUIDE if no route or general map)
  // Tab 3: "내 코스" (ROUTE_DETAIL, MAP_GUIDE if has route, COMPLETION)
  
  const getTabClass = (isSelected: boolean) => {
    return `flex flex-col items-center justify-center flex-1 py-2 text-xs font-semibold transition-all ${
      isSelected
        ? 'text-brand-primary scale-105'
        : 'text-brand-subtext hover:text-brand-primary'
    }`;
  };

  const isTab1Active = [
    'START',
    'PREF_DEMOGRAPHICS',
    'PREF_INTERESTS',
    'LOADING',
    'ROUTE_COMPARISON',
  ].includes(activeScreen);

  const isTab2Active = ['QUICK_FIND'].includes(activeScreen) || (activeScreen === 'MAP_GUIDE' && !hasActiveRoute);
  const isTab3Active = ['ROUTE_DETAIL', 'COMPLETION'].includes(activeScreen) || (activeScreen === 'MAP_GUIDE' && hasActiveRoute);

  return (
    <nav className="bg-white border-t border-brand-light/60 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.03)] absolute bottom-0 left-0 right-0 z-40">
      <div className="flex h-16 items-center justify-around max-w-md mx-auto px-4">
        {/* Tab 1: 맞춤동선 */}
        <button
          onClick={() => onScreenChange('START')}
          className={getTabClass(isTab1Active)}
          aria-label="맞춤동선 메뉴"
        >
          <Route className={`w-5.5 h-5.5 mb-1 ${isTab1Active ? 'text-brand-primary' : 'text-brand-subtext'}`} />
          <span>맞춤동선</span>
        </button>

        {/* Tab 2: 공원지도 */}
        <button
          onClick={() => onScreenChange('QUICK_FIND')}
          className={getTabClass(isTab2Active)}
          aria-label="공원지도 및 빠른 시설 찾기 메뉴"
        >
          <Map className={`w-5.5 h-5.5 mb-1 ${isTab2Active ? 'text-brand-primary' : 'text-brand-subtext'}`} />
          <span>공원지도</span>
        </button>

        {/* Tab 3: 내 코스 */}
        <button
          onClick={() => {
            if (hasActiveRoute) {
              onScreenChange('MAP_GUIDE');
            } else {
              onScreenChange('START');
            }
          }}
          className={getTabClass(isTab3Active)}
          aria-label="내 코스 추적 메뉴"
          disabled={!hasActiveRoute && activeScreen !== 'COMPLETION'}
        >
          <ClipboardList
            className={`w-5.5 h-5.5 mb-1 ${
              isTab3Active
                ? 'text-brand-primary'
                : hasActiveRoute
                ? 'text-brand-subtext'
                : 'text-brand-subtext/30'
            }`}
          />
          <span className={!hasActiveRoute && activeScreen !== 'COMPLETION' ? 'opacity-40' : ''}>내 코스</span>
        </button>
      </div>
    </nav>
  );
};
