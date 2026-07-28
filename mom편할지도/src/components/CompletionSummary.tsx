/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Award, Heart, Check, RefreshCw, Star, Smile, Meh, Frown } from 'lucide-react';
import { Route } from '../types';

interface CompletionSummaryProps {
  route: Route;
  onRestart: () => void;
}

export const CompletionSummary: React.FC<CompletionSummaryProps> = ({ route, onRestart }) => {
  const [satisfaction, setSatisfaction] = useState<'very' | 'good' | 'normal' | 'bad' | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const availableTags = [
    { id: 'comfortable', label: '경로가 편안했어요' },
    { id: 'easy_facilities', label: '편의시설을 찾기 쉬웠어요' },
    { id: 'heat_warning', label: '폭염 안내가 유용했어요' },
    { id: 'long_distance', label: '이동거리가 조금 길었어요' },
    { id: 'lack_facilities', label: '원하는 특정 시설이 부족했어요' },
  ];

  const handleTagToggle = (tagId: string) => {
    if (tags.includes(tagId)) {
      setTags(tags.filter((t) => t !== tagId));
    } else {
      setTags([...tags, tagId]);
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-brand-light shadow-[0_12px_36px_rgba(25,122,103,0.06)] space-y-6">
      {/* Celebration Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center bg-brand-light p-4 rounded-full text-brand-primary mb-1">
          <Award className="w-10 h-10 animate-bounce" />
        </div>
        <h2 className="text-2xl font-black text-brand-text tracking-tight">오늘의 맞춤 동선 완료!</h2>
        <p className="text-xs text-brand-subtext font-medium">
          더위 위험 노출을 막고 안전하게 산책을 마쳤습니다. 맘 편한 동선 보고서입니다.
        </p>
      </div>

      {/* Stats Summary Card */}
      <div className="bg-brand-sky/50 rounded-2xl p-5 border border-brand-light/40 space-y-4">
        <h3 className="text-xs font-bold text-brand-primary text-center">🏆 안전 보행 요약 보고</h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-3.5 rounded-xl border border-brand-light/30 text-center">
            <span className="text-[10px] text-brand-subtext font-semibold block mb-0.5">총 이동시간</span>
            <strong className="text-base font-extrabold text-brand-text">
              {Math.floor(route.totalTime / 60) > 0 ? `${Math.floor(route.totalTime / 60)}시간 ` : ''}
              {route.totalTime % 60}분
            </strong>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-brand-light/30 text-center">
            <span className="text-[10px] text-brand-subtext font-semibold block mb-0.5">총 이동거리</span>
            <strong className="text-base font-extrabold text-brand-text">{route.totalDistance} km</strong>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-brand-light/30 text-center">
            <span className="text-[10px] text-brand-subtext font-semibold block mb-0.5">방문 시설 수</span>
            <strong className="text-base font-extrabold text-brand-text">{route.waypoints.length}곳 방문</strong>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-brand-light/30 text-center">
            <span className="text-[10px] text-brand-subtext font-semibold block mb-0.5">그늘·실내 비율</span>
            <strong className="text-base font-extrabold text-brand-primary">{route.shadedIndoorRatio}%</strong>
          </div>
        </div>

        {/* Saved resources brief */}
        <div className="text-[11px] text-brand-subtext text-center font-medium bg-white/70 py-2 rounded-xl">
          🚿 이동 중 <span className="text-brand-primary font-bold">화장실 2곳</span>, <span className="text-brand-primary font-bold">수유실 1곳</span>을 완벽하게 경유했습니다.
        </div>
      </div>

      {/* Quick Survey */}
      <div className="space-y-4 pt-1 border-t border-brand-light/50">
        {!isSubmitted ? (
          <>
            <h4 className="text-sm font-extrabold text-brand-text text-center">
              추천 동선이 도움이 되었나요?
            </h4>

            {/* Scale options */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => setSatisfaction('very')}
                className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                  satisfaction === 'very'
                    ? 'border-brand-primary bg-brand-light/50 text-brand-primary'
                    : 'border-brand-light hover:bg-brand-bg text-brand-subtext'
                }`}
              >
                <Smile className="w-6 h-6" />
                <span className="text-[10px] font-bold">매우 도움 됨</span>
              </button>

              <button
                onClick={() => setSatisfaction('good')}
                className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                  satisfaction === 'good'
                    ? 'border-brand-primary bg-brand-light/50 text-brand-primary'
                    : 'border-brand-light hover:bg-brand-bg text-brand-subtext'
                }`}
              >
                <Smile className="w-6 h-6 opacity-80" />
                <span className="text-[10px] font-bold">도움 됨</span>
              </button>

              <button
                onClick={() => setSatisfaction('normal')}
                className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                  satisfaction === 'normal'
                    ? 'border-brand-primary bg-brand-light/50 text-brand-primary'
                    : 'border-brand-light hover:bg-brand-bg text-brand-subtext'
                }`}
              >
                <Meh className="w-6 h-6" />
                <span className="text-[10px] font-bold">보통</span>
              </button>

              <button
                onClick={() => setSatisfaction('bad')}
                className={`py-3 px-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center space-y-1 ${
                  satisfaction === 'bad'
                    ? 'border-brand-orange bg-brand-orange/5 text-brand-orange'
                    : 'border-brand-light hover:bg-brand-bg text-brand-subtext'
                }`}
              >
                <Frown className="w-6 h-6" />
                <span className="text-[10px] font-bold">아쉬움</span>
              </button>
            </div>

            {/* Check tags */}
            {satisfaction && (
              <div className="space-y-2.5 animate-in fade-in slide-in-from-top-2">
                <p className="text-xs font-semibold text-brand-text text-center">
                  어떤 점이 가장 인상적이었거나 아쉬웠나요? (복수 선택)
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {availableTags.map((tag) => {
                    const isSelected = tags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        onClick={() => handleTagToggle(tag.id)}
                        className={`text-[11px] font-medium px-3 py-1.5 rounded-full border transition-all ${
                          isSelected
                            ? 'bg-brand-primary text-white border-brand-primary'
                            : 'bg-brand-bg text-brand-subtext border-brand-light/80 hover:bg-brand-light/40'
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleSubmit}
                  className="w-full mt-2 bg-brand-primary hover:bg-brand-deep text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-md shadow-brand-primary/10"
                >
                  만족도 평가 제출하기
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-4 space-y-2 animate-in zoom-in-95">
            <div className="inline-flex items-center justify-center bg-brand-light/50 p-2.5 rounded-full text-brand-primary">
              <Check className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-brand-text">소중한 의견 감사드립니다!</h4>
            <p className="text-xs text-brand-subtext">보호자님의 의견은 AI 동선 최적화 학습 모델에 즉시 반영됩니다.</p>
          </div>
        )}
      </div>

      {/* Main Restart Button */}
      <button
        onClick={onRestart}
        className="w-full py-4 px-6 bg-brand-light text-brand-primary hover:bg-brand-primary hover:text-white font-extrabold text-sm rounded-2xl transition-all flex items-center justify-center space-x-2 border border-brand-primary/20"
      >
        <RefreshCw className="w-4 h-4" />
        <span>새로운 공원 동선 만들기</span>
      </button>
    </div>
  );
};
