/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FacilityCategory =
  | 'entrance'
  | 'animal'
  | 'plant'
  | 'playground'
  | 'experience'
  | 'performance'
  | 'walk'
  | 'toilet'
  | 'nursery' // 수유실
  | 'stroller' // 유모차대여소
  | 'shop' // 매점
  | 'water' // 음수대
  | 'indoor_rest'; // 실내 휴식공간

export interface Facility {
  id: string;
  name: string;
  category: FacilityCategory;
  x: number; // For rendering on custom SVG Map (0-100)
  y: number; // For rendering on custom SVG Map (0-100)
  operatingHours: string;
  isOpen: boolean;
  strollerAccessible: boolean;
  indoor: boolean;
  shaded: boolean;
  description: string;
  lat?: number;
  lng?: number;
}

export type RouteType = 'heat_safety' | 'min_movement' | 'attraction';

export interface Route {
  id: string;
  routeName: string;
  routeType: RouteType;
  totalTime: number; // in minutes
  totalDistance: number; // in km
  shadedIndoorRatio: number; // percentage, e.g., 72
  maxOutdoorMinutes: number; // max consecutive outdoor minutes
  walkingBurden: '낮음' | '보통' | '높음';
  heatSafetyLevel: '좋음' | '보통' | '주의';
  includedFacilities: string[]; // facility IDs
  waypoints: string[]; // sequence of facility names or IDs
  recommendationReason: string;
}

export interface UserPreferences {
  childAgeGroup: '0-2' | '3-5' | '6-9' | '';
  childCount: '1' | '2' | '3+' | '';
  mobility: 'walk' | 'stroller' | 'wheelchair' | '';
  heatSensitivity: 'normal' | 'sensitive' | 'very_sensitive' | '';
  stayDuration: '1h' | '2h' | '3h+' | '';
  walkingPreference: 'min' | 'moderate' | 'plenty' | '';
  selectedInterests: string[]; // e.g. ['animal', 'playground']
  selectedFacilities: string[]; // e.g. ['toilet', 'nursery']
  priority: 'heat' | 'movement' | 'sightseeing';
}

export interface WeatherData {
  temp: number;
  humidity: number;
  sensoryTemp: number;
  heatRisk: '낮음' | '보통' | '높음' | '매우높음';
  currentTime: string;
}

export interface BriefingInfo {
  nextDestination: string;
  minutesLeft: number;
  distanceLeft: number;
  environmentType: 'shaded' | 'indoor' | 'outdoor';
  upcomingFacility: string;
  continuousOutdoorMinutes: number;
  hasNurseryNearby: boolean;
  hasToiletNearby: boolean;
}

export type AppScreen =
  | 'START'
  | 'PREF_DEMOGRAPHICS'
  | 'PREF_INTERESTS'
  | 'LOADING'
  | 'ROUTE_COMPARISON'
  | 'ROUTE_DETAIL'
  | 'MAP_GUIDE'
  | 'QUICK_FIND'
  | 'COMPLETION';
