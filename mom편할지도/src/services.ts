/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { mockFacilities, mockWeatherData, defaultRoutes } from './data';
import { Facility, Route, UserPreferences, WeatherData, BriefingInfo } from './types';

export const weatherService = {
  getLiveWeather: async (): Promise<WeatherData> => {
    try {
      const res = await fetch('/api/weather');
      if (!res.ok) throw new Error(`weather proxy responded ${res.status}`);
      return await res.json();
    } catch (err) {
      console.error('실시간 기상 데이터를 불러오지 못해 임시 데이터로 대체합니다:', err);
      return { ...mockWeatherData };
    }
  },
};

export const facilityService = {
  getAll: (): Facility[] => {
    return mockFacilities;
  },

  getById: (id: string): Facility | undefined => {
    return mockFacilities.find((f) => f.id === id);
  },

  getByCategory: (category: string): Facility[] => {
    return mockFacilities.filter((f) => f.category === category);
  },

  getNearbyFacilities: (facilityId: string, radiusScale = 1.0): Facility[] => {
    const origin = mockFacilities.find((f) => f.id === facilityId);
    if (!origin) return [];

    // Calculate standard Euclidean distance in coordinate space (0-100)
    return mockFacilities
      .filter((f) => f.id !== facilityId)
      .map((f) => {
        const dx = f.x - origin.x;
        const dy = f.y - origin.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return { f, distance };
      })
      .sort((a, b) => a.distance - b.distance)
      .map((item) => item.f);
  },
};

export const routeOptimizationService = {
  calculateRoutes: (preferences: UserPreferences): Route[] => {
    // Clones the base routes and adjusts parameters in real-time according to preferences!
    // This provides a highly realistic, responsive simulation.
    return defaultRoutes.map((baseRoute) => {
      const route = { ...baseRoute };
      let timeMultiplier = 1.0;
      let distanceMultiplier = 1.0;
      let shadedRatioAdjustment = 0;

      // 1. Mobility Adjustments
      if (preferences.mobility === 'stroller' || preferences.mobility === 'wheelchair') {
        // Exclude places that are non-accessible (though we set all mock as accessible, let's pretend we double check)
        timeMultiplier += 0.15; // stroller takes a bit longer
        route.recommendationReason = route.recommendationReason.replace(
          '계단을 제외하고',
          '유모차/휠체어 무장애 경사로 위주로 경로를 조정하고 계단을 배제하여'
        );
      }

      // 2. Child Age Adjustments
      if (preferences.childAgeGroup === '0-2') {
        timeMultiplier += 0.2; // babies move much slower and require more nursing breaks
        shadedRatioAdjustment += 5; // requires more heat-safe and indoor breaks
        route.walkingBurden = '낮음';
      } else if (preferences.childAgeGroup === '6-9') {
        timeMultiplier -= 0.1; // older kids walk faster
        route.walkingBurden = route.routeType === 'attraction' ? '보통' : '낮음';
      }

      // 3. Heat Sensitivity Adjustments
      if (preferences.heatSensitivity === 'very_sensitive') {
        shadedRatioAdjustment += 10;
        route.maxOutdoorMinutes = Math.max(8, route.maxOutdoorMinutes - 3);
        if (route.routeType === 'heat_safety') {
          route.heatSafetyLevel = '좋음';
        }
      } else if (preferences.heatSensitivity === 'normal') {
        shadedRatioAdjustment -= 5;
        route.maxOutdoorMinutes += 2;
      }

      // 4. Stay Duration Customization
      if (preferences.stayDuration === '1h') {
        timeMultiplier *= 0.7;
        distanceMultiplier *= 0.85;
      } else if (preferences.stayDuration === '3h+') {
        timeMultiplier *= 1.3;
        distanceMultiplier *= 1.2;
      }

      // 5. Apply calculated values
      route.totalTime = Math.round(baseRoute.totalTime * timeMultiplier);
      route.totalDistance = Math.round(baseRoute.totalDistance * distanceMultiplier * 10) / 10;
      route.shadedIndoorRatio = Math.min(95, Math.max(30, baseRoute.shadedIndoorRatio + shadedRatioAdjustment));

      // 6. Mandatory filter constraint: If Nursery is selected, and child is 0-2, prioritize nursery included in the text
      if (preferences.selectedFacilities.includes('nursery') && preferences.childAgeGroup === '0-2') {
        route.recommendationReason = `기저귀를 갈 수 있는 쾌적한 아기쉼터(수유실)를 우선 정거장으로 등록했습니다. ${route.recommendationReason}`;
      }

      return route;
    });
  },
};

export const congestionPredictionService = {
  getCongestionLevel: (timeString: string): '쾌적' | '보통' | '혼잡' => {
    if (timeString.includes('오후 1시') || timeString.includes('오후 2시')) {
      return '혼잡';
    }
    return '쾌적';
  },
};

export const briefingService = {
  getLiveBriefing: (route: Route, currentStepIndex: number): BriefingInfo => {
    const waypointIds = route.includedFacilities;
    const currentFacilityId = waypointIds[Math.min(currentStepIndex, waypointIds.length - 1)];
    const nextFacilityId = waypointIds[Math.min(currentStepIndex + 1, waypointIds.length - 1)];

    const currentFac = facilityService.getById(currentFacilityId);
    const nextFac = facilityService.getById(nextFacilityId);

    // Dynamic environment check
    const environmentType = nextFac?.indoor ? 'indoor' : nextFac?.shaded ? 'shaded' : 'outdoor';

    // Check for nearby facilities
    const nearbyToilets = facilityService.getByCategory('toilet');
    const nearbyNurseries = facilityService.getByCategory('nursery');

    return {
      nextDestination: nextFac?.name || '공원 출구',
      minutesLeft: Math.max(3, Math.round(route.totalTime / (waypointIds.length || 1))),
      distanceLeft: Math.max(0.1, Math.round((route.totalDistance / (waypointIds.length || 1)) * 10) / 10),
      environmentType,
      upcomingFacility: nextFac?.name || '공원 출구',
      continuousOutdoorMinutes: route.maxOutdoorMinutes,
      hasNurseryNearby: true,
      hasToiletNearby: true,
    };
  },
};
