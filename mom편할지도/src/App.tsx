/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  ShieldAlert,
  MapPin,
  Trees,
  Compass,
  Check,
  Award,
  Users,
  Clock,
  Heart,
  Calendar,
  AlertTriangle,
  Flame,
  ArrowLeft,
  X,
  Sparkles,
  Map,
  Compass as CompassIcon,
  Tent,
} from 'lucide-react';

import { AppScreen, UserPreferences, WeatherData, Route, Facility, BriefingInfo } from './types';
import { mockWeatherData, mockFacilities, defaultRoutes, getFacilityById } from './data';
import {
  weatherService,
  facilityService,
  routeOptimizationService,
  congestionPredictionService,
  briefingService,
} from './services';

// Import our modular sub-components
import { Header } from './components/Header';
import { BottomNavigation } from './components/BottomNavigation';
import { WeatherRiskCard } from './components/WeatherRiskCard';
import { OptionCard } from './components/OptionCard';
import { RouteCard } from './components/RouteCard';
import { SafetyAlertModal } from './components/SafetyAlertModal';
import { PracticalBriefingCard } from './components/PracticalBriefingCard';
import { CompletionSummary } from './components/CompletionSummary';
import { QuickFacilities } from './components/QuickFacilities';
import { ParkMap } from './components/ParkMap';
import { NaverParkMap } from './components/NaverParkMap';

export default function App() {
  // Navigation & Screen State
  const [activeScreen, setActiveScreen] = useState<AppScreen>('START');
  const [prevScreens, setPrevScreens] = useState<AppScreen[]>([]);

  // Weather state
  const [weather, setWeather] = useState<WeatherData>(mockWeatherData);

  // User input preferences state
  const [preferences, setPreferences] = useState<UserPreferences>({
    childAgeGroup: '3-5', // Default values initialized to common scenario
    childCount: '1',
    mobility: 'stroller',
    heatSensitivity: 'very_sensitive',
    stayDuration: '2h',
    walkingPreference: 'min',
    selectedInterests: ['animal', 'plant', 'playground'],
    selectedFacilities: ['toilet', 'nursery'],
    priority: 'heat',
  });

  // Generated Routes state
  const [routes, setRoutes] = useState<Route[]>(defaultRoutes);
  const [selectedRoute, setSelectedRoute] = useState<Route | undefined>(undefined);
  const [activeRouteIndex, setActiveRouteIndex] = useState(0);

  // Active navigation tracking state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isDemoEmergencyActive, setIsDemoEmergencyActive] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyAccepted, setEmergencyAccepted] = useState(false);

  // Highlighted facility on Map
  const [highlightedFacilityId, setHighlightedFacilityId] = useState<string | undefined>(undefined);

  // Map representation type (Naver vs SVG)
  const [mapType, setMapType] = useState<'naver' | 'svg'>('naver');

  // Load weather and live predictions
  useEffect(() => {
    async function loadData() {
      const liveWeather = await weatherService.getLiveWeather();
      setWeather(liveWeather);
    }
    loadData();
    const intervalId = setInterval(loadData, 10 * 60 * 1000); // 10분마다 갱신
    return () => clearInterval(intervalId);
  }, []);

  // Custom navigation push/pop to preserve user steps
  const navigateTo = (screen: AppScreen) => {
    setPrevScreens([...prevScreens, activeScreen]);
    setActiveScreen(screen);
  };

  const navigateBack = () => {
    if (prevScreens.length > 0) {
      const copy = [...prevScreens];
      const previous = copy.pop();
      setPrevScreens(copy);
      if (previous) {
        setActiveScreen(previous);
      }
    } else {
      setActiveScreen('START');
    }
  };

  // Triggering the AI recommendation generation
  const handleGenerateRoutes = () => {
    navigateTo('LOADING');
    // Simulate real calculations for 2.5 seconds
    setTimeout(() => {
      const calculated = routeOptimizationService.calculateRoutes(preferences);
      setRoutes(calculated);
      setSelectedRoute(calculated[0]); // Default to first (AI optimal)
      navigateTo('ROUTE_COMPARISON');
    }, 2500);
  };

  // Facility Quick Select guidance from Category Tab
  const handleStartGuidanceToFacility = (facility: Facility) => {
    // Generate a quick customized single-point route to the nearest facility
    const customRoute: Route = {
      id: 'r-quick-find',
      routeName: `가장 가까운 ${facility.name} 지름길`,
      routeType: 'min_movement',
      totalTime: 5,
      totalDistance: 0.18,
      shadedIndoorRatio: facility.shaded ? 100 : 0,
      maxOutdoorMinutes: 3,
      walkingBurden: '낮음',
      heatSafetyLevel: facility.indoor ? '좋음' : '보통',
      includedFacilities: ['f-main-gate', facility.id],
      waypoints: ['정문', facility.name],
      recommendationReason: `가장 긴급한 상황을 돕기 위해 유모차 무장애 길을 고려하여 최단 직선 코스로 계산되었습니다.`,
    };
    setSelectedRoute(customRoute);
    setCurrentStepIndex(0);
    setIsDemoEmergencyActive(false);
    setEmergencyAccepted(false);
    navigateTo('MAP_GUIDE');
  };

  // Handle accepting alternate emergency route
  const handleAcceptSafetyRoute = () => {
    if (!selectedRoute) return;

    // Divert current path to include the indoor oasis (Botanic / Glass conservatory)
    const diverted: Route = {
      ...selectedRoute,
      routeName: '🚨 폭염 대피 우회 코스',
      totalTime: selectedRoute.totalTime + 5, // Extra 5 min
      shadedIndoorRatio: Math.min(95, selectedRoute.shadedIndoorRatio + 15),
      maxOutdoorMinutes: 4, // Heavily reduced outdoor sun time
      includedFacilities: [
        ...selectedRoute.includedFacilities.slice(0, currentStepIndex + 1),
        'f-indoor-rainbow', // Inserted cold air rest point
        ...selectedRoute.includedFacilities.slice(currentStepIndex + 1),
      ],
      waypoints: [
        ...selectedRoute.waypoints.slice(0, currentStepIndex + 1),
        '무지개 유리온실 쉼터 (대피)',
        ...selectedRoute.waypoints.slice(currentStepIndex + 1),
      ],
      recommendationReason: '체감온도 36도 경보 발령에 따라 무지개 유리온실 쉼터를 경유하도록 대안 경로가 임시 적용되었습니다.',
    };

    setSelectedRoute(diverted);
    setEmergencyAccepted(true);
    setShowEmergencyModal(false);
    setIsDemoEmergencyActive(false);
  };

  // Live briefing parameters recalculator
  const getActiveBriefing = (): BriefingInfo => {
    if (!selectedRoute) {
      return {
        nextDestination: '꼬마동물원',
        minutesLeft: 8,
        distanceLeft: 0.2,
        environmentType: 'shaded',
        upcomingFacility: '꼬마동물원',
        continuousOutdoorMinutes: 11,
        hasNurseryNearby: true,
        hasToiletNearby: true,
      };
    }
    return briefingService.getLiveBriefing(selectedRoute, currentStepIndex);
  };

  const briefing = getActiveBriefing();
  const hasActiveRoute = selectedRoute !== undefined;

  return (
    <div className="min-h-screen bg-[#F7FAF9] text-[#1D2A28] font-sans flex flex-col select-none">
      
      {/* Editorial Desktop Header - Hidden on mobile/tablet */}
      <header className="hidden lg:flex h-16 bg-white border-b border-[#E2E8E5] px-8 items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="text-2xl tracking-tighter">
            <span className="font-black text-[#11584C]">MOM</span>
            <span className="font-medium text-[#197A67]">편할지도</span>
          </div>
          <div className="h-4 w-[1px] bg-[#E2E8E5]"></div>
          <span className="text-sm text-[#687773] font-medium">아이와 걷는 가장 편안한 길</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 text-sm font-bold">
              <span className="text-[#D84A4A]">폭염 경보</span>
              <span className="px-2 py-0.5 bg-[#FEE2E2] text-[#D84A4A] rounded text-[10px]">위험도 높음</span>
            </div>
            <span className="text-xs text-[#687773]">서울어린이대공원 · 오후 1:30</span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 flex flex-col lg:flex-row justify-center items-stretch lg:p-6 p-0 gap-6 overflow-hidden max-w-7xl mx-auto w-full">
        
        {/* Left Column: User Input & Conditions - Hidden on mobile/tablet */}
        <div className="hidden lg:flex w-72 flex-col gap-4 shrink-0 justify-start py-4">
          <div className="bg-white rounded-3xl p-5 border border-[#E2E8E5] shadow-sm">
            <h3 className="text-xs font-bold text-[#687773] uppercase tracking-wider mb-4">현재 조건 요약</h3>
            <div className="space-y-3">
              <div className="p-3 bg-[#F0F5F4] rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-lg">👶</div>
                <div>
                  <div className="text-xs text-[#687773]">아이 연령</div>
                  <div className="text-sm font-bold">
                    {preferences.childAgeGroup === '0-2' ? '0~2세 영아' : preferences.childAgeGroup === '3-5' ? '3~5세 유아' : '6~9세 아동'} ({preferences.childCount}명)
                  </div>
                </div>
              </div>
              <div className="p-3 bg-[#F0F5F4] rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-lg">🛒</div>
                <div>
                  <div className="text-xs text-[#687773]">이동 수단</div>
                  <div className="text-sm font-bold">
                    {preferences.mobility === 'stroller' ? '유모차 동행' : preferences.mobility === 'wheelchair' ? '휠체어 이용' : '스스로 걷기'}
                  </div>
                </div>
              </div>
              <div className="p-3 bg-[#F0F5F4] rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-lg">⏱️</div>
                <div>
                  <div className="text-xs text-[#687773]">체류 예정</div>
                  <div className="text-sm font-bold">
                    {preferences.stayDuration === '1h' ? '약 1시간' : preferences.stayDuration === '2h' ? '약 2시간' : '3시간 이상'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#11584C] text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">실시간 날씨 정보</h3>
              <div className="text-4xl font-light mb-1">{weather.temp}<span className="text-xl">℃</span></div>
              <div className="text-sm font-medium mb-4">체감온도 {weather.sensoryTemp}℃ · 습도 {weather.humidity}%</div>
              <div className="p-3 bg-white/10 rounded-xl text-xs leading-relaxed">
                "오늘 오후는 지표면 열기가 매우 강합니다. 가급적 그늘길과 실내 전시관 위주의 동선을 권장합니다."
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-[#197A67] rounded-full blur-2xl opacity-50"></div>
          </div>
        </div>

        {/* Center: Interactive Mobile Map Frame */}
        <div className="flex-1 flex items-center justify-center py-4">
          <div className="w-full max-w-md bg-white min-h-screen lg:min-h-[720px] lg:max-h-[740px] lg:w-[360px] lg:rounded-[3rem] lg:border-[8px] lg:border-[#1D2A28] lg:shadow-2xl overflow-y-auto flex flex-col relative border border-brand-light/30">
            
            {/* Universal Header with status */}
            <Header weather={weather} />

            {/* Dynamic Content Views */}
            <main className="flex-1 pb-24 p-4 space-y-4">
              <AnimatePresence mode="wait">
            
            {/* VIEW 1: START SCREEN */}
            {activeScreen === 'START' && (
              <motion.div
                key="start-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-4"
              >
                {/* Brand Showcase */}
                <div className="text-center py-4 space-y-2">
                  <span className="text-sm font-extrabold text-brand-primary bg-brand-light/60 px-3.5 py-1 rounded-full border border-brand-primary/10">
                    🏆 서울어린이대공원 폭염안전 길잡이
                  </span>
                  <h1 className="text-3xl font-black text-brand-text tracking-tight">
                    MOM<span className="text-brand-primary">편할지도</span>
                  </h1>
                  <p className="text-xs text-brand-subtext max-w-xs mx-auto leading-relaxed">
                    “더위는 피하고, 즐거움은 가까이” <br />
                    날씨, 그늘, 보행 부담, 필수 편의시설 접근성을 종합해 아기와 부모에게 완벽히 어울리는 동선을 설계합니다.
                  </p>
                </div>

                {/* SVG Visual Graphic Banner */}
                <div className="bg-brand-sky/30 border border-brand-light/40 rounded-3xl p-5 aspect-[16/9] flex items-center justify-center relative overflow-hidden">
                  <div className="absolute top-2 left-2 flex items-center space-x-1 bg-white/80 backdrop-blur-xs px-2 py-0.5 rounded-md border border-brand-light/20 text-[9px] font-bold text-brand-deep">
                    <Trees className="w-2.5 h-2.5 text-brand-primary" />
                    <span>실시간 안전 구역</span>
                  </div>
                  <div className="text-center space-y-2.5 z-10">
                    <p className="text-sm font-black text-brand-text">지금, 그늘길로 안내 받으세요</p>
                    <div className="flex justify-center space-x-1.5 text-2xl">
                      <span>🌳</span>
                      <span className="animate-pulse">👶</span>
                      <span>🗺️</span>
                      <span>❄️</span>
                    </div>
                  </div>
                  {/* Styled background grid segments */}
                  <div className="absolute w-24 h-24 bg-brand-light rounded-full -bottom-10 -left-10 opacity-60" />
                  <div className="absolute w-32 h-32 bg-brand-sky rounded-full -top-16 -right-16 opacity-75" />
                </div>

                {/* Weather risk monitoring advisory */}
                <WeatherRiskCard
                  weather={weather}
                  onStartRoute={() => navigateTo('PREF_DEMOGRAPHICS')}
                  onQuickFind={() => navigateTo('QUICK_FIND')}
                />

                {/* Public utility guidance banner */}
                <div className="p-4 bg-brand-bg rounded-2xl text-center border border-brand-light/40 text-[10px] text-brand-subtext leading-relaxed">
                  📱 공원 내 곳곳의 <strong>QR코드</strong>를 스캔하시면, 별도의 모바일 앱 설치 없이 현재 정류장에서 즉시 맞춤 경로 계산이 연동됩니다.
                </div>
              </motion.div>
            )}

            {/* VIEW 2: PROFILE SETUP - STEP 1 (DEMOGRAPHICS) */}
            {activeScreen === 'PREF_DEMOGRAPHICS' && (
              <motion.div
                key="pref-demographics"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Step header progress */}
                <div className="flex items-center justify-between">
                  <button onClick={navigateBack} className="p-1 rounded-full text-brand-subtext hover:bg-brand-light/40">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-[10px] font-bold text-brand-primary bg-brand-light px-2.5 py-1 rounded-full">
                    단계 1 / 2
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-xl font-black text-brand-text tracking-tight">어떤 가족과 함께 오셨나요?</h2>
                  <p className="text-xs text-brand-subtext">간단한 맞춤 정보를 바탕으로 아이의 걷기 속도와 더위 조절 능력을 계산합니다.</p>
                </div>

                {/* Age selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">1. 동반 자녀 연령대</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: '0-2', label: '0~2세 영아', emoji: '🍼' },
                      { id: '3-5', label: '3~5세 유아', emoji: '🧸' },
                      { id: '6-9', label: '6~9세 아동', emoji: '🎒' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreferences({ ...preferences, childAgeGroup: item.id as any })}
                        className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                          preferences.childAgeGroup === item.id
                            ? 'border-brand-primary bg-brand-light/30 text-brand-primary font-bold'
                            : 'border-brand-light bg-white text-brand-subtext hover:bg-brand-bg'
                        }`}
                      >
                        <span className="text-lg">{item.emoji}</span>
                        <span className="text-[11px] font-bold">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobility mode selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">2. 주요 이동 수단</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'walk', label: '스스로 걷기', emoji: '👟' },
                      { id: 'stroller', label: '유모차 동행', emoji: '👶' },
                      { id: 'wheelchair', label: '휠체어 이용', emoji: '♿' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreferences({ ...preferences, mobility: item.id as any })}
                        className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                          preferences.mobility === item.id
                            ? 'border-brand-primary bg-brand-light/30 text-brand-primary font-bold'
                            : 'border-brand-light bg-white text-brand-subtext hover:bg-brand-bg'
                        }`}
                      >
                        <span className="text-lg">{item.emoji}</span>
                        <span className="text-[11px] font-bold">{item.label}</span>
                      </button>
                    ))}
                  </div>
                  {preferences.mobility === 'stroller' && (
                    <p className="text-[10px] text-brand-primary font-semibold mt-1">
                      💡 유모차 선택 시, 계단 구간이나 고도차가 심한 가파른 길을 배제하고 경사로 위주로 동선을 재구성합니다.
                    </p>
                  )}
                </div>

                {/* Heat Sensitivity selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">3. 자녀의 더위 민감도</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'normal', label: '보통', emoji: '😌' },
                      { id: 'sensitive', label: '조금 민감', emoji: '🥵' },
                      { id: 'very_sensitive', label: '매우 민감', emoji: '🔥' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreferences({ ...preferences, heatSensitivity: item.id as any })}
                        className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                          preferences.heatSensitivity === item.id
                            ? 'border-brand-primary bg-brand-light/30 text-brand-primary font-bold'
                            : 'border-brand-light bg-white text-brand-subtext hover:bg-brand-bg'
                        }`}
                      >
                        <span className="text-lg">{item.emoji}</span>
                        <span className="text-[11px] font-bold">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration limits selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">4. 오늘 공원 체류 예정 시간</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: '1h', label: '1시간 내외' },
                      { id: '2h', label: '2시간 안팎' },
                      { id: '3h+', label: '3시간 이상' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreferences({ ...preferences, stayDuration: item.id as any })}
                        className={`p-3 rounded-2xl border text-center text-xs font-bold transition-all ${
                          preferences.stayDuration === item.id
                            ? 'border-brand-primary bg-brand-primary text-white'
                            : 'border-brand-light bg-white text-brand-subtext hover:bg-brand-bg'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Next Step Action CTA */}
                <button
                  onClick={() => navigateTo('PREF_INTERESTS')}
                  className="w-full mt-4 bg-brand-primary hover:bg-brand-deep text-white font-bold py-4 px-6 rounded-2xl shadow-md transition-all text-sm flex items-center justify-center space-x-1"
                >
                  <span>다음 단계 선택하기</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* VIEW 3: PROFILE SETUP - STEP 2 (INTERESTS & FACILITIES) */}
            {activeScreen === 'PREF_INTERESTS' && (
              <motion.div
                key="pref-interests"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Header back */}
                <div className="flex items-center justify-between">
                  <button onClick={navigateBack} className="p-1 rounded-full text-brand-subtext hover:bg-brand-light/40">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-[10px] font-bold text-brand-primary bg-brand-light px-2.5 py-1 rounded-full">
                    단계 2 / 2
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-xl font-black text-brand-text tracking-tight">무엇을 보고 싶으신가요?</h2>
                  <p className="text-xs text-brand-subtext">관심 있는 방문 구역과 반드시 경로에 포함되어야 할 필수 시설을 선택합니다.</p>
                </div>

                {/* Interest Facility checklist cards */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">1. 관심 테마 / 목적지 (중복 선택)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'animal', label: '동물 관람', icon: '🦁' },
                      { id: 'plant', label: '식물원 구경', icon: '🌴' },
                      { id: 'playground', label: '야외 놀이터', icon: '🎡' },
                      { id: 'experience', label: '실내 체험', icon: '🎨' },
                      { id: 'performance', label: '공연/음악', icon: '🎻' },
                      { id: 'walk', label: '자연 산책', icon: '🌲' },
                    ].map((item) => {
                      const isSelected = preferences.selectedInterests.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            const newInterests = isSelected
                              ? preferences.selectedInterests.filter((id) => id !== item.id)
                              : [...preferences.selectedInterests, item.id];
                            setPreferences({ ...preferences, selectedInterests: newInterests });
                          }}
                          className={`p-3 rounded-2xl border transition-all flex flex-col items-center justify-center space-y-1 ${
                            isSelected
                              ? 'border-brand-primary bg-brand-light/20 text-brand-primary font-bold'
                              : 'border-brand-light bg-white text-brand-subtext hover:bg-brand-bg'
                          }`}
                        >
                          <span className="text-lg">{item.icon}</span>
                          <span className="text-[10px] font-bold">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mandatory Essential facilities along path */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">2. 거치는 필수 편의시설 (중복 선택)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'toilet', label: '안전 화장실', icon: '🚽' },
                      { id: 'nursery', label: '꿈나래 수유실', icon: '🍼' },
                      { id: 'stroller', label: '유모차 대여', icon: '👶' },
                      { id: 'shop', label: '음료 매점/음수대', icon: '🥤' },
                    ].map((item) => {
                      const isSelected = preferences.selectedFacilities.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            const newFacs = isSelected
                              ? preferences.selectedFacilities.filter((id) => id !== item.id)
                              : [...preferences.selectedFacilities, item.id];
                            setPreferences({ ...preferences, selectedFacilities: newFacs });
                          }}
                          className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                            isSelected
                              ? 'border-brand-primary bg-brand-light/20 text-brand-primary font-bold'
                              : 'border-brand-light bg-white text-brand-subtext hover:bg-brand-bg'
                          }`}
                        >
                          <span className="text-xs font-bold flex items-center space-x-1.5">
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                          </span>
                          <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'bg-brand-primary border-brand-primary text-white' : 'border-brand-light'}`}>
                            {isSelected && <Check className="w-2.5 h-2.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Priority setting */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-text block">3. 추천 동선 최우선 가중치</label>
                  <div className="bg-brand-orange/5 p-3 rounded-2xl border border-brand-orange/20 text-xs text-brand-orange font-bold flex items-center space-x-2 mb-2.5">
                    <Sun className="w-4 h-4" />
                    <span>오늘은 폭염 위험이 높아 &apos;더위 최소&apos; 가 가중치 기본값으로 잠금 적용됩니다.</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'heat', label: '더위 최소', desc: '그늘 우선' },
                      { id: 'movement', label: '이동 최소', desc: '최단 경로' },
                      { id: 'sightseeing', label: '볼거리 중심', desc: '다채로운 체험' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={item.id !== 'heat'} // Locked to heat safety for compliance with weather alert
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          item.id === 'heat'
                            ? 'border-brand-primary bg-brand-primary text-white font-black shadow-sm'
                            : 'border-brand-light/40 bg-brand-bg/40 text-brand-subtext/40 cursor-not-allowed'
                        }`}
                      >
                        <span className="text-xs block font-bold">{item.label}</span>
                        <span className="text-[9px] block opacity-85 mt-0.5">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerateRoutes}
                  className="w-full mt-4 bg-brand-primary hover:bg-brand-deep text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-brand-primary/10 transition-all flex items-center justify-center space-x-2 text-sm"
                >
                  <Sparkles className="w-4 h-4 fill-white" />
                  <span>맞춤 동선 생성하기</span>
                </button>
              </motion.div>
            )}

            {/* VIEW 4: ANALYZING AI LOADER */}
            {activeScreen === 'LOADING' && (
              <motion.div
                key="loading-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center justify-center space-y-6 text-center"
              >
                {/* Custom animated park path SVG */}
                <div className="w-24 h-24 relative flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-brand-light animate-spin border-t-brand-primary" />
                  <Map className="w-10 h-10 text-brand-primary animate-pulse" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-brand-text tracking-tight">가족에게 알맞은 동선을 찾고 있어요</h3>
                  <p className="text-xs text-brand-subtext">서울어린이대공원 보행네트워크 AI 계산 엔진 구동 중...</p>
                </div>

                {/* Staggered text logs checklist simulating live calculations */}
                <div className="bg-brand-sky/40 border border-brand-light/30 rounded-2xl p-4 max-w-xs w-full text-left space-y-2 text-xs font-semibold text-brand-deep">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-brand-primary rounded-full animate-ping" />
                    <span>🌡️ 현재 체감온도 35℃ 위험 계수 분석 완료</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-brand-primary rounded-full animate-ping" />
                    <span>🌳 나무그늘 및 에어컨 실내 구간 우선 가중치 설정</span>
                  </div>
                  <div className="flex items-center space-x-2 text-brand-subtext/70">
                    <span className="w-1.5 h-1.5 bg-brand-light rounded-full" />
                    <span>👶 유모차용 계단 제외 통행 경로 계산</span>
                  </div>
                  <div className="flex items-center space-x-2 text-brand-subtext/70">
                    <span className="w-1.5 h-1.5 bg-brand-light rounded-full" />
                    <span>🍼 화장실 · 수유실 쉼터 촘촘한 경유 최적화</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* VIEW 5: RECOMMENDATION ROUTE COMPARISON */}
            {activeScreen === 'ROUTE_COMPARISON' && (
              <motion.div
                key="route-comparison"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Nav bar */}
                <div className="flex items-center justify-between">
                  <button onClick={() => navigateTo('START')} className="p-1 rounded-full text-brand-subtext hover:bg-brand-light/40 flex items-center space-x-1">
                    <ChevronLeft className="w-4 h-4" />
                    <span className="text-xs font-bold">홈으로</span>
                  </button>
                  <span className="text-[10px] text-brand-subtext font-bold">
                    맞춤 조건: {preferences.mobility === 'stroller' ? '유모차' : '도보'} · {preferences.stayDuration} 방문
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-xl font-black text-brand-text tracking-tight">가족에게 추천하는 맞춤 동선</h2>
                  <p className="text-xs text-brand-subtext">체감온도와 필수 편의시설 유무를 종합적으로 계산한 3가지 경로 대안입니다.</p>
                </div>

                {/* Grid Comparison Cards list */}
                <div className="space-y-3.5">
                  {routes.map((route, idx) => (
                    <RouteCard
                      key={route.id}
                      route={route}
                      isSelected={selectedRoute?.id === route.id}
                      onSelect={() => setSelectedRoute(route)}
                      onGoDetail={() => {
                        setSelectedRoute(route);
                        navigateTo('ROUTE_DETAIL');
                      }}
                    />
                  ))}
                </div>

                {/* Final Selection Action CTA */}
                <button
                  onClick={() => {
                    setCurrentStepIndex(0);
                    setIsDemoEmergencyActive(false);
                    setEmergencyAccepted(false);
                    navigateTo('MAP_GUIDE');
                  }}
                  className="w-full bg-brand-primary hover:bg-brand-deep text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-brand-primary/10 transition-all text-sm flex items-center justify-center space-x-1.5"
                >
                  <MapPin className="w-4 h-4" />
                  <span>선택한 동선으로 길 안내 시작</span>
                </button>
              </motion.div>
            )}

            {/* VIEW 6: ROUTE DETAIL TIMELINE */}
            {activeScreen === 'ROUTE_DETAIL' && selectedRoute && (
              <motion.div
                key="route-detail"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Header Navigation */}
                <div className="flex items-center justify-between">
                  <button onClick={navigateBack} className="p-1 rounded-full text-brand-subtext hover:bg-brand-light/40 flex items-center space-x-1">
                    <ChevronLeft className="w-4 h-4" />
                    <span className="text-xs font-bold">이전 단계</span>
                  </button>
                  <span className="text-[10px] font-bold text-brand-primary bg-brand-light px-2.5 py-1 rounded-full">
                    상세 타임라인
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-black text-brand-text tracking-tight">{selectedRoute.routeName} 상세 미리보기</h3>
                  <p className="text-xs text-brand-subtext">각 경유지 별 도보 시간, 그늘 유무 및 기저귀 교환 등의 세부 정보를 제공합니다.</p>
                </div>

                {/* Summary quick report */}
                <div className="bg-brand-bg border border-brand-light/60 p-4 rounded-2xl grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <span className="text-[10px] text-brand-subtext font-semibold block">총 도보 시간</span>
                    <strong className="text-brand-text font-black">{selectedRoute.totalTime}분</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-subtext font-semibold block">총 거리</span>
                    <strong className="text-brand-text font-black">{selectedRoute.totalDistance}km</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-brand-subtext font-semibold block">그늘막 비율</span>
                    <strong className="text-brand-primary font-black">{selectedRoute.shadedIndoorRatio}%</strong>
                  </div>
                </div>

                {/* Detailed Timeline list */}
                <div className="relative pl-6 border-l-2 border-brand-light/60 space-y-5 ml-2 py-2">
                  {selectedRoute.includedFacilities.map((id, index) => {
                    const fac = getFacilityById(id);
                    if (!fac) return null;

                    return (
                      <div key={`${fac.id}-${index}`} className="relative">
                        {/* Dot indicator */}
                        <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-white border-2 border-brand-primary flex items-center justify-center">
                          <span className="w-1.5 h-1.5 bg-brand-primary rounded-full" />
                        </div>

                        <div className="space-y-1 text-left">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-bold text-brand-text">{fac.name}</h4>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-sm ${fac.indoor ? 'bg-blue-50 text-blue-500 font-bold' : fac.shaded ? 'bg-brand-light text-brand-primary font-bold' : 'bg-brand-orange/10 text-brand-orange'}`}>
                              {fac.indoor ? '에어컨' : fac.shaded ? '나무그늘' : '땡볕 햇빛'}
                            </span>
                          </div>
                          <p className="text-xs text-brand-subtext leading-relaxed">{fac.description}</p>
                          
                          {/* Sled segments info */}
                          {index < selectedRoute.includedFacilities.length - 1 && (
                            <div className="text-[10px] font-bold text-brand-primary bg-brand-light/30 px-3 py-1.5 rounded-xl border border-brand-light/30 inline-block mt-1">
                              🚶 다음 정류장까지 {index === 0 ? '4' : index === 1 ? '8' : index === 2 ? '7' : '9'}분 소요 (유모차 무장애 길 우선)
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Final Launch button */}
                <button
                  onClick={() => {
                    setCurrentStepIndex(0);
                    setIsDemoEmergencyActive(false);
                    setEmergencyAccepted(false);
                    navigateTo('MAP_GUIDE');
                  }}
                  className="w-full bg-brand-primary hover:bg-brand-deep text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-brand-primary/10 transition-all text-sm flex items-center justify-center space-x-1"
                >
                  <MapPin className="w-4 h-4" />
                  <span>이 맞춤 경로로 길안내 출발</span>
                </button>
              </motion.div>
            )}

            {/* VIEW 7: ACTUAL MAP GUIDE (THE MAIN SERVICE SCREEN) */}
            {activeScreen === 'MAP_GUIDE' && selectedRoute && (
              <motion.div
                key="map-guide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Header navigation bar */}
                <div className="flex items-center justify-between">
                  <button onClick={() => navigateTo('ROUTE_COMPARISON')} className="p-1 rounded-full text-brand-subtext hover:bg-brand-light/40 flex items-center space-x-1">
                    <ChevronLeft className="w-4 h-4" />
                    <span className="text-xs font-bold">이전</span>
                  </button>
                  <div className="text-center">
                    <span className="text-xs font-extrabold text-brand-text block">{selectedRoute.routeName}</span>
                    {emergencyAccepted && (
                      <span className="text-[9px] bg-brand-primary/10 text-brand-primary font-bold px-2 py-0.5 rounded-full mt-0.5 inline-block">
                        🛡️ 에어컨 대피 우회 코스 가동 중
                      </span>
                    )}
                  </div>
                  <div className="w-8" /> {/* Balance */}
                </div>

                {/* Map Type Selector Tab */}
                <div className="flex bg-brand-light/20 p-1 rounded-2xl border border-brand-light/40">
                  <button
                    onClick={() => setMapType('naver')}
                    className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl transition-all flex items-center justify-center space-x-1 ${
                      mapType === 'naver'
                        ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/10'
                        : 'text-brand-subtext hover:text-brand-primary'
                    }`}
                  >
                    <span>📡 실시간 네이버 지도</span>
                  </button>
                  <button
                    onClick={() => setMapType('svg')}
                    className={`flex-1 py-2 text-[11px] font-extrabold rounded-xl transition-all flex items-center justify-center space-x-1 ${
                      mapType === 'svg'
                        ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/10'
                        : 'text-brand-subtext hover:text-brand-primary'
                    }`}
                  >
                    <span>🎨 일러스트 지도</span>
                  </button>
                </div>

                {/* Interactive Map Component */}
                {mapType === 'naver' ? (
                  <NaverParkMap
                    selectedRoute={selectedRoute}
                    currentStepIndex={currentStepIndex}
                    highlightedFacilityId={selectedRoute.includedFacilities[currentStepIndex]}
                    isDemoEmergencyActive={isDemoEmergencyActive}
                  />
                ) : (
                  <ParkMap
                    selectedRoute={selectedRoute}
                    currentStepIndex={currentStepIndex}
                    highlightedFacilityId={selectedRoute.includedFacilities[currentStepIndex]}
                    isDemoEmergencyActive={isDemoEmergencyActive}
                  />
                )}

                {/* AI Practical briefing helper card */}
                <PracticalBriefingCard
                  route={selectedRoute}
                  currentStepIndex={currentStepIndex}
                  totalSteps={selectedRoute.includedFacilities.length}
                  briefing={briefing}
                  onNextStep={() => {
                    if (currentStepIndex === selectedRoute.includedFacilities.length - 1) {
                      navigateTo('COMPLETION');
                    } else {
                      setCurrentStepIndex(currentStepIndex + 1);
                    }
                  }}
                  onPrevStep={() => {
                    if (currentStepIndex > 0) {
                      setCurrentStepIndex(currentStepIndex - 1);
                    }
                  }}
                  onReplan={() => navigateTo('PREF_DEMOGRAPHICS')}
                  onShowDemoAlert={() => {
                    setIsDemoEmergencyActive(true);
                    setShowEmergencyModal(true);
                  }}
                />
              </motion.div>
            )}

            {/* VIEW 8: QUICK FIND SHEET */}
            {activeScreen === 'QUICK_FIND' && (
              <motion.div
                key="quick-find"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <button onClick={navigateBack} className="p-1 rounded-full text-brand-subtext hover:bg-brand-light/40">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-xs font-black text-brand-primary uppercase">Quick Facilities Finder</span>
                </div>

                {/* Fast find modular tool */}
                <QuickFacilities
                  onStartGuidanceToFacility={handleStartGuidanceToFacility}
                />
              </motion.div>
            )}

            {/* VIEW 9: COMPLETION & CONTEST SUMMARY REPORT */}
            {activeScreen === 'COMPLETION' && selectedRoute && (
              <motion.div
                key="completion-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Completion summary feedback card */}
                <CompletionSummary
                  route={selectedRoute}
                  onRestart={() => {
                    setSelectedRoute(undefined);
                    setCurrentStepIndex(0);
                    setIsDemoEmergencyActive(false);
                    setEmergencyAccepted(false);
                    navigateTo('START');
                  }}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* Global Bottom Tab Bar Menu */}
        <BottomNavigation
          activeScreen={activeScreen}
          onScreenChange={(screen) => {
            // Keep track of navigation stack
            setPrevScreens([...prevScreens, activeScreen]);
            setActiveScreen(screen);
          }}
          hasActiveRoute={hasActiveRoute}
        />

        {/* Safety Alert Modal for High heat situations */}
        <SafetyAlertModal
          isOpen={showEmergencyModal}
          onClose={() => {
            setShowEmergencyModal(false);
            setIsDemoEmergencyActive(false);
          }}
          onAcceptSafetyRoute={handleAcceptSafetyRoute}
        />

          </div>
        </div>

        {/* Right Column: AI Insights & Navigation - Hidden on mobile/tablet */}
        <div className="hidden lg:flex w-72 flex-col gap-4 shrink-0 justify-start py-4">
          <div className="bg-white rounded-3xl p-5 border border-[#E2E8E5] shadow-sm flex-1 flex flex-col">
            <h3 className="text-xs font-bold text-[#687773] uppercase tracking-wider mb-4">AI 동선 분석 리포트</h3>
            
            {selectedRoute ? (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm font-bold mb-2">
                      <span>폭염 안전도</span>
                      <span className="text-[#197A67]">{selectedRoute.heatSafetyLevel === '좋음' ? '최상' : '우수'}</span>
                    </div>
                    <div className="h-2 w-full bg-[#F0F5F4] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#197A67] transition-all duration-500" 
                        style={{ width: selectedRoute.heatSafetyLevel === '좋음' ? '92%' : '80%' }}
                      ></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm font-bold mb-2">
                      <span>그늘/실내 비율</span>
                      <span className="text-[#197A67]">{selectedRoute.shadedIndoorRatio}%</span>
                    </div>
                    <div className="h-2 w-full bg-[#F0F5F4] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#197A67] transition-all duration-500" 
                        style={{ width: `${selectedRoute.shadedIndoorRatio}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F0F5F4]">
                    <h4 className="text-xs font-bold text-[#687773] mb-3">추천 사유 및 분석</h4>
                    <ul className="text-xs space-y-3 leading-relaxed">
                      <li className="flex gap-2">
                        <span className="text-[#197A67] font-bold">•</span>
                        <span>{selectedRoute.recommendationReason}</span>
                      </li>
                      {preferences.mobility === 'stroller' && (
                        <li className="flex gap-2">
                          <span className="text-[#197A67] font-bold">•</span>
                          <span>유모차 이동을 방해하는 계단 구간을 완전히 제외했습니다.</span>
                        </li>
                      )}
                      <li className="flex gap-2">
                        <span className="text-[#197A67] font-bold">•</span>
                        <span>아동의 연령대({preferences.childAgeGroup}세)를 고려해 최적화되었습니다.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <span className="text-4xl mb-3">✨</span>
                <p className="text-xs text-[#687773] leading-relaxed">
                  원하는 맞춤 조건을 선택하고 동선을 생성하면 이곳에 실시간 AI 폭염 안전도 리포트가 완성됩니다.
                </p>
              </div>
            )}
          </div>

          <button 
            onClick={() => navigateTo('QUICK_FIND')}
            className="w-full bg-[#1D2A28] text-white rounded-2xl p-4 font-bold flex items-center justify-between hover:bg-black transition-colors shadow-lg"
          >
            <span>편의시설 빠른 찾기</span>
            <span className="text-xl">→</span>
          </button>
        </div>

      </div>

      {/* Bottom Status Bar - Hidden on mobile/tablet */}
      <footer className="hidden lg:flex h-12 bg-[#1D2A28] text-white/50 text-[10px] px-8 items-center justify-between shrink-0">
        <div>서울어린이대공원 공식 데이터 연동 중 · 서비스 시연용 프로토타입</div>
        <div className="flex gap-4">
          <span>이용약관</span>
          <span>개인정보처리방침</span>
          <span>공공데이터활용안내</span>
        </div>
      </footer>
    </div>
  );
}
