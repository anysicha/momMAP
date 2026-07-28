/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Sun } from 'lucide-react';
import { Route } from '../types';
import { mockFacilities } from '../data';

interface NaverParkMapProps {
  selectedRoute?: Route;
  currentStepIndex: number;
  highlightedFacilityId?: string;
  isDemoEmergencyActive?: boolean;
}

declare global {
  interface Window {
    naver: any;
  }
}

export const NaverParkMap: React.FC<NaverParkMapProps> = ({
  selectedRoute,
  currentStepIndex,
  highlightedFacilityId,
  isDemoEmergencyActive = false,
}) => {
  const mapElement = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(!!window.naver);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [mapInstance, setMapInstance] = useState<any>(null);
  
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);

  // Map Filter Options
  const [showToilets, setShowToilets] = useState(true);
  const [showNurseries, setShowNurseries] = useState(true);
  const [showFood, setShowFood] = useState(true);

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

  // 1. Dynamically Load Naver Maps API script
  useEffect(() => {
    if (window.naver) {
      setIsLoaded(true);
      return;
    }

    const scriptId = 'naver-map-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'text/javascript';
      script.src = 'https://openapi.map.naver.com/openapi/v3/maps.js?ncpClientId=yj1w99u1dm';
      script.async = true;
      document.head.appendChild(script);
    }

    const handleScriptLoad = () => {
      // Small timeout to ensure naver object is fully initialized
      setTimeout(() => {
        if (window.naver && window.naver.maps) {
          setIsLoaded(true);
        } else {
          setLoadError(true);
        }
      }, 300);
    };

    const handleScriptError = () => {
      setLoadError(true);
    };

    script.addEventListener('load', handleScriptLoad);
    script.addEventListener('error', handleScriptError);

    // Fallback error handler after 3 seconds in case script gets blocked
    const timeoutId = setTimeout(() => {
      if (!window.naver) {
        setLoadError(true);
      }
    }, 4000);

    return () => {
      script.removeEventListener('load', handleScriptLoad);
      script.removeEventListener('error', handleScriptError);
      clearTimeout(timeoutId);
    };
  }, []);

  // Filter facilities based on checkboxes
  const visibleFacilities = mockFacilities.filter((fac) => {
    if (fac.category === 'toilet') return showToilets;
    if (fac.category === 'nursery') return showNurseries;
    if (fac.category === 'shop' || fac.category === 'water') return showFood;
    return true; // Always show core destinations
  });

  // 2. Initialize Naver Map
  useEffect(() => {
    if (!isLoaded || !mapElement.current || loadError) return;

    try {
      const naver = window.naver;
      
      // Seoul Children's Grand Park Center Coordinate
      const parkCenter = new naver.maps.LatLng(37.549281, 127.081188);
      
      const mapOptions = {
        center: parkCenter,
        zoom: 16,
        minZoom: 14,
        maxZoom: 18,
        zoomControl: true,
        zoomControlOptions: {
          position: naver.maps.Position.RIGHT_CENTER,
          style: naver.maps.ZoomControlStyle.SMALL,
        },
        mapTypeControl: true,
        mapTypeControlOptions: {
          position: naver.maps.Position.TOP_RIGHT,
          style: naver.maps.MapTypeControlStyle.BUTTON,
        },
        logoControl: false,
      };

      const map = new naver.maps.Map(mapElement.current, mapOptions);
      setMapInstance(map);

      return () => {
        // Clean up map listeners if any
      };
    } catch (e) {
      console.error("Naver Maps Initialization Failed", e);
      setLoadError(true);
    }
  }, [isLoaded, loadError]);

  // 3. Render and update markers, polyline and user location
  useEffect(() => {
    if (!mapInstance || !isLoaded) return;

    const naver = window.naver;

    // Clear previous markers
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];

    // Create facility markers
    visibleFacilities.forEach((fac) => {
      if (!fac.lat || !fac.lng) return;

      const position = new naver.maps.LatLng(fac.lat, fac.lng);
      const isHighlighted = highlightedFacilityId === fac.id;
      const size = isHighlighted ? 32 : 24;

      const markerContent = `
        <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer; transform: translate(-50%, -50%);">
          <div style="
            width: ${size}px; 
            height: ${size}px; 
            background: ${isHighlighted ? '#F28C3C' : 'white'}; 
            border: ${isHighlighted ? '2px solid white' : '1.5px solid #197A67'}; 
            border-radius: 50%; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: ${isHighlighted ? '15px' : '12px'}; 
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
            transition: all 0.2s ease-out;
            transform: ${isHighlighted ? 'scale(1.15) translateY(-2px)' : 'scale(1)'};
          ">
            ${categoryIcons[fac.category] || '📍'}
          </div>
          <div style="
            font-size: 9px; 
            font-weight: 800; 
            color: #1D2A28; 
            background: rgba(255,255,255,0.92); 
            padding: 2px 5px; 
            border-radius: 4px; 
            border: 1px solid #E2E8E5; 
            margin-top: 3px; 
            white-space: nowrap;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          ">
            ${fac.name.replace('어린이대공원 ', '')}
          </div>
        </div>
      `;

      const marker = new naver.maps.Marker({
        position,
        map: mapInstance,
        icon: {
          content: markerContent,
          anchor: new naver.maps.Point(0, 0)
        }
      });

      markersRef.current.push(marker);
    });

    // Handle Active Route Polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    if (selectedRoute) {
      const waypoints = selectedRoute.includedFacilities
        .map((id) => mockFacilities.find((f) => f.id === id))
        .filter((fac): fac is typeof mockFacilities[0] => !!fac && !!fac.lat && !!fac.lng);

      if (waypoints.length > 0) {
        const pathCoords = waypoints.map(wp => new naver.maps.LatLng(wp.lat, wp.lng));
        
        const polyline = new naver.maps.Polyline({
          map: mapInstance,
          path: pathCoords,
          strokeColor: isDemoEmergencyActive ? '#D84A4A' : '#197A67',
          strokeOpacity: 0.85,
          strokeWeight: 5,
          strokeStyle: isDemoEmergencyActive ? 'dash' : 'solid',
          strokeLineCap: 'round',
          strokeLineJoin: 'round',
        });

        polylineRef.current = polyline;

        // Draw Sequence Numbers
        waypoints.forEach((wp, idx) => {
          const wpPos = new naver.maps.LatLng(wp.lat, wp.lng);
          const seqMarker = new naver.maps.Marker({
            position: wpPos,
            map: mapInstance,
            icon: {
              content: `
                <div style="
                  background: #FFFFFF;
                  color: #197A67;
                  border: 2px solid #197A67;
                  width: 16px;
                  height: 16px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 9px;
                  font-weight: 900;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                  transform: translate(8px, -12px);
                ">
                  ${idx + 1}
                </div>
              `,
              anchor: new naver.maps.Point(0, 0)
            }
          });
          markersRef.current.push(seqMarker);
        });
      }
    }

    // Handle Current User Pulsing Marker
    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
      userMarkerRef.current = null;
    }

    if (selectedRoute) {
      const waypoints = selectedRoute.includedFacilities
        .map((id) => mockFacilities.find((f) => f.id === id))
        .filter((fac): fac is typeof mockFacilities[0] => !!fac && !!fac.lat && !!fac.lng);

      const index = Math.min(currentStepIndex, waypoints.length - 1);
      const userPos = waypoints[index];

      if (userPos && userPos.lat && userPos.lng) {
        const userLatLng = new naver.maps.LatLng(userPos.lat, userPos.lng);
        
        const userMarker = new naver.maps.Marker({
          position: userLatLng,
          map: mapInstance,
          icon: {
            content: `
              <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transform: translate(-16px, -16px);">
                <div style="
                  position: absolute; 
                  width: 100%; 
                  height: 100%; 
                  border-radius: 50%; 
                  background: #4A90E2; 
                  opacity: 0.4; 
                  animation: naver-pulse 1.8s infinite ease-in-out;
                "></div>
                <div style="
                  width: 12px; 
                  height: 12px; 
                  background: #FFFFFF; 
                  border: 3.5px solid #4A90E2; 
                  border-radius: 50%; 
                  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                "></div>
              </div>
            `,
            anchor: new naver.maps.Point(0, 0)
          }
        });

        userMarkerRef.current = userMarker;

        // Gently pan map to center user's current step location
        mapInstance.panTo(userLatLng);
      }
    }
  }, [mapInstance, visibleFacilities, highlightedFacilityId, selectedRoute, currentStepIndex, isDemoEmergencyActive, isLoaded]);

  // CSS Keyframe Injection for the Pulse effect
  useEffect(() => {
    const styleId = 'naver-pulse-style';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      @keyframes naver-pulse {
        0% { transform: scale(0.3); opacity: 0.8; }
        100% { transform: scale(1.3); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }, []);

  if (loadError) {
    return (
      <div className="bg-red-50 rounded-3xl p-5 border border-red-200 shadow-sm space-y-3 flex flex-col justify-center items-center text-center">
        <span className="text-3xl">⚠️</span>
        <h4 className="text-sm font-bold text-red-800">네이버 지도 API 연동 안내</h4>
        <p className="text-xs text-red-600 leading-relaxed max-w-xs">
          네이버 지도 API를 불러오는 데 어려움이 있습니다. 현재 환경의 도메인이 Naver Developer Console에 등록되지 않았을 수 있습니다.
        </p>
        <div className="p-3 bg-white rounded-xl border border-red-100 text-[11px] text-[#687773] text-left leading-relaxed">
          <span className="font-extrabold text-[#11584C]">💡 엔지니어 힌트:</span><br/>
          제공해주신 클라이언트 ID <strong>yj1w99u1dm</strong>는 배포 서버 도메인이 Naver Cloud Platform 콘솔에 정상 등록되면 완벽하게 작동합니다. 우측 하단의 [일러스트 지도] 전환 버튼을 눌러 안전하게 전환하실 수 있습니다.
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="h-64 flex flex-col justify-center items-center text-center space-y-3 bg-brand-bg/40 rounded-3xl border border-brand-light">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-brand-subtext font-bold">네이버 실시간 지도 로드 중...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-4 border border-brand-light shadow-[0_4px_24px_rgba(25,122,103,0.03)] space-y-3.5">
      {/* Map Interactive Filters */}
      <div className="flex flex-wrap gap-2 items-center bg-brand-bg/50 p-2.5 rounded-2xl border border-brand-light/30">
        <span className="text-[10px] text-brand-subtext font-bold uppercase shrink-0">실시간 레이어:</span>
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
          <span>🥤 카페/스낵</span>
        </button>
      </div>

      {/* Map Element */}
      <div className="relative border border-brand-light/60 rounded-2xl overflow-hidden shadow-inner aspect-[4/3] w-full bg-slate-50">
        <div ref={mapElement} className="w-full h-full" />

        {/* Floating Danger indicators in case of emergency */}
        {isDemoEmergencyActive && (
          <div className="absolute top-3 right-3 bg-brand-red/95 text-white text-[9.5px] font-black px-2.5 py-1.5 rounded-xl flex items-center space-x-1 animate-pulse shadow-md z-[100]">
            <Sun className="w-3 h-3 text-brand-yellow" />
            <span>중앙 광장 폭염 경보 발생!</span>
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
          <span className="w-3 h-3 bg-white rounded-md border border-brand-primary inline-block text-center text-[7.5px] leading-3">❄️</span>
          <span>실내 냉방 쉼터</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-3 h-3 bg-brand-primary rounded-md border border-white inline-block text-center text-[7.5px] leading-3 text-white">🦁</span>
          <span>동물원/식물원 시설</span>
        </div>
      </div>
    </div>
  );
};
