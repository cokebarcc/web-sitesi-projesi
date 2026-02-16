/**
 * GÖREN Puan İyileştirme Önerileri Bileşeni
 *
 * Tüm GÖREN modülleri (BH, İLÇESM, ADSH vb.) için gösterge verilerini
 * analiz ederek puan artırma önerilerini gösteren panel.
 */

import React, { useMemo, useState } from 'react';
import { BHTableRow } from '../../../src/services/gorenStorage';
import { IndicatorDefinition, CalculationSummary, InstitutionType, RecommendationsSummary } from '../types/goren.types';
import { generateRecommendations, generateGenericRecommendations } from '../../../utils/gorenRecommendations';

interface GorenRecommendationsProps {
  bhTableData: BHTableRow[];
  definitions: IndicatorDefinition[];
  summary: CalculationSummary | null;
  totalGP: number;
  moduleType?: InstitutionType;
}

// Öncelik renkleri — sadece badge için hafif ayrım
const PRIORITY_COLORS: Record<string, { badge: string }> = {
  critical: { badge: 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300' },
  high: { badge: 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300' },
  medium: { badge: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300' },
  low: { badge: 'bg-[var(--surface-2)] text-[var(--text-2)]' }
};

const PRIORITY_LABELS: Record<string, string> = {
  critical: 'Kritik',
  high: 'Yüksek',
  medium: 'Orta',
  low: 'Düşük'
};

function formatGD(value: number | null, direction?: string): string {
  if (value === null) return '-';
  return value % 1 === 0 ? value.toString() : value.toFixed(2);
}

// Modül tipine göre gösterge kısaltma prefix'i
const MODULE_PREFIX: Record<InstitutionType, string> = {
  BH: 'BH',
  ILCESM: 'İLÇESM',
  ADSH: 'ADSH',
  ASH: 'ASH',
  ILSM: 'İLSM'
};

export const GorenRecommendations: React.FC<GorenRecommendationsProps> = ({
  bhTableData,
  definitions,
  summary,
  totalGP,
  moduleType = 'BH'
}) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const recommendationsSummary: RecommendationsSummary = useMemo(() => {
    if (moduleType === 'BH') {
      return generateRecommendations(bhTableData, definitions, totalGP);
    }
    return generateGenericRecommendations(bhTableData, definitions, totalGP, moduleType);
  }, [bhTableData, definitions, totalGP, moduleType]);

  const indicatorPrefix = MODULE_PREFIX[moduleType] || 'BH';

  const toggleRow = (code: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const maxPossibleGP = definitions.reduce((sum, d) => sum + d.maxPoints, 0);

  if (recommendationsSummary.recommendations.length === 0) {
    return null;
  }

  const displayedRecommendations = showAll
    ? recommendationsSummary.recommendations
    : recommendationsSummary.recommendations.slice(0, 10);

  return (
    <div className="g-section-card rounded-[20px] backdrop-blur-xl">
      {/* A) Başlık + Tahmini Puan Rozeti */}
      <div className="flex items-center justify-between" style={{ padding: 'var(--g-space-5) var(--g-space-6)', borderBottom: '1px solid var(--g-border)' }}>
        <div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-rose-500 rounded-full"></div>
            <h3 className="text-base font-semibold text-[var(--text-1)]">Puan İyileştirme Önerileri</h3>
          </div>
          <p className="text-[11px] text-[var(--text-3)] mt-0.5">{recommendationsSummary.recommendations.length} göstergede iyileştirme potansiyeli</p>
        </div>
        <div className="flex items-center gap-2">
          {recommendationsSummary.easyTargetGain > 0 && (
            <div className="px-3 py-1.5 rounded-xl text-[13px] font-bold bg-[var(--surface-2)] border border-[var(--border-1)] text-[var(--text-1)]">
              Kolay hedeflerle: {recommendationsSummary.easyTargetTotalGP} puan
            </div>
          )}
          <div className="px-3 py-1.5 rounded-xl text-[13px] bg-[var(--surface-2)] border border-[var(--border-1)] text-[var(--text-3)]">
            Tüm potansiyel: {recommendationsSummary.estimatedTotalGP}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* B) Özet İstatistik Kartları */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MiniCard
            title="Kolay Hedefler"
            value={`+${recommendationsSummary.easyTargetGain}`}
            subtitle={`puan (${recommendationsSummary.easyTargets.length} gösterge)`}
          />
          <MiniCard
            title="Sıfır Puanlı"
            value={recommendationsSummary.zeroPointIndicators.toString()}
            subtitle="gösterge"
          />
          <MiniCard
            title="Kısmi Puanlı"
            value={recommendationsSummary.partialPointIndicators.toString()}
            subtitle="gösterge"
          />
          <MiniCard
            title="Toplam Potansiyel"
            value={`+${recommendationsSummary.totalPotentialGain}`}
            subtitle="puan (tüm öneriler)"
          />
        </div>

        {/* E) Tahmini Puan Bar - 3 katmanlı */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--text-3)]">Mevcut: <span className="font-bold text-[var(--text-1)]">{totalGP}</span></span>
            {recommendationsSummary.easyTargetGain > 0 && (
              <span className="text-[var(--text-3)]">Kolay hedeflerle: <span className="font-bold text-[var(--text-1)]">{recommendationsSummary.easyTargetTotalGP}</span></span>
            )}
            <span className="text-[var(--text-3)]">Maks: <span className="font-bold text-[var(--text-1)]">{maxPossibleGP}</span></span>
          </div>
          <div className="relative h-4 bg-[var(--surface-2)] rounded-full border border-[var(--border-1)] overflow-hidden backdrop-blur-xl">
            {/* Katman 3: Tüm potansiyel (en altta, soluk) */}
            <div
              className="absolute top-0 left-0 h-full bg-rose-500/15 rounded-full transition-all duration-500"
              style={{ width: `${maxPossibleGP > 0 ? (recommendationsSummary.estimatedTotalGP / maxPossibleGP) * 100 : 0}%` }}
            />
            {/* Katman 2: Kolay hedefler (ortada) */}
            {recommendationsSummary.easyTargetGain > 0 && (
              <div
                className="absolute top-0 left-0 h-full bg-rose-500/35 rounded-full transition-all duration-500"
                style={{ width: `${maxPossibleGP > 0 ? (recommendationsSummary.easyTargetTotalGP / maxPossibleGP) * 100 : 0}%` }}
              />
            )}
            {/* Katman 1: Mevcut puan (üstte, koyu) */}
            <div
              className="absolute top-0 left-0 h-full bg-rose-500 rounded-full transition-all duration-500"
              style={{ width: `${maxPossibleGP > 0 ? (totalGP / maxPossibleGP) * 100 : 0}%` }}
            />
          </div>
          <div className="flex items-center gap-4 text-xs text-[var(--text-3)]">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
              Mevcut Puan
            </span>
            {recommendationsSummary.easyTargetGain > 0 && (
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-rose-500/35 inline-block" />
                Kolay Hedefler
              </span>
            )}
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-rose-500/15 inline-block border border-rose-500/25" />
              Tüm Potansiyel
            </span>
          </div>
        </div>

        {/* C) Kolay Ulaşılabilir Hedefler */}
        {recommendationsSummary.easyTargets.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-rose-500 rounded-full"></div>
                <h4 className="text-sm font-semibold text-[var(--text-1)]">Kolay Ulaşılabilir Hedefler</h4>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border-1)] text-[var(--text-2)]">
                Toplam +{recommendationsSummary.easyTargetGain} puan
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recommendationsSummary.easyTargets.slice(0, 6).map(et => (
                <div
                  key={et.indicatorCode}
                  className="p-4 rounded-[20px] bg-white/90 dark:bg-slate-800/70 border border-black/[0.10] dark:border-white/[0.14] shadow-[0_4px_16px_rgba(0,0,0,0.10),0_1px_4px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.45),0_1px_4px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.14),0_2px_6px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.3)] transition-all"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-mono text-[var(--text-3)]">{indicatorPrefix}-{et.sira}</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">+{et.pointsGainable}p</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--text-1)] mb-2 line-clamp-2">{et.indicatorName}</p>
                  <div className="text-xs text-[var(--text-3)]">
                    <span>{formatGD(et.currentGD)}</span>
                    <span className="mx-1">&rarr;</span>
                    <span className="font-medium text-[var(--text-1)]">{formatGD(et.targetGD)}</span>
                  </div>
                  <p className="text-xs text-[var(--text-3)] mt-1">{et.nextTierCondition}</p>
                  {et.actionHint && (
                    <p className="text-xs text-[var(--text-2)] mt-1.5 flex items-center gap-1">
                      <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                      {et.actionHint}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* D) Tüm Öneriler Listesi */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-4 bg-rose-500 rounded-full"></div>
            <h4 className="text-sm font-semibold text-[var(--text-1)]">
              Tüm Öneriler ({recommendationsSummary.recommendations.length})
            </h4>
          </div>
          <div className="space-y-1">
            {displayedRecommendations.map(rec => {
              const colors = PRIORITY_COLORS[rec.priority];
              const isExpanded = expandedRows.has(rec.indicatorCode);

              return (
                <div key={rec.indicatorCode} className="rounded-[20px] border border-[var(--border-1)] overflow-hidden">
                  {/* Ana satır */}
                  <button
                    onClick={() => toggleRow(rec.indicatorCode)}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[var(--surface-hover)] transition-colors text-left"
                  >
                    {/* Öncelik rozeti */}
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${colors.badge}`}>
                      {PRIORITY_LABELS[rec.priority]}
                    </span>

                    {/* Gösterge no + adı */}
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-mono text-[var(--text-3)]">{indicatorPrefix}-{rec.sira}</span>
                      <span className="mx-2 text-sm text-[var(--text-1)] truncate">{rec.indicatorName}</span>
                    </div>

                    {/* GD değerleri */}
                    <div className="hidden md:flex items-center gap-1 text-xs shrink-0">
                      <span className="text-[var(--text-3)]">{formatGD(rec.currentGD)}</span>
                      <span className="text-[var(--text-3)]">&rarr;</span>
                      <span className="font-medium text-[var(--text-1)]">{formatGD(rec.targetGD)}</span>
                    </div>

                    {/* Potansiyel puan */}
                    <span className="px-2 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      +{rec.pointsGainable}p
                    </span>

                    {/* Expand icon */}
                    <svg
                      className={`w-4 h-4 text-[var(--text-3)] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Genişletilmiş detay */}
                  {isExpanded && (
                    <div className="px-4 py-3 border-t border-[var(--border-1)] bg-[var(--surface-2)] space-y-2">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-[var(--text-3)]">Kategori</span>
                          <p className="font-medium text-[var(--text-1)]">{rec.categoryName}</p>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">Mevcut GP</span>
                          <p className="font-medium text-[var(--text-1)]">{rec.currentGP} / {rec.maxPoints}</p>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">Hedef GP</span>
                          <p className="font-medium text-[var(--text-1)]">{rec.targetGP} / {rec.maxPoints}</p>
                        </div>
                        <div>
                          <span className="text-[var(--text-3)]">Yön</span>
                          <p className="font-medium text-[var(--text-1)]">
                            {rec.direction === 'decrease' ? 'GD azaltılmalı' : 'GD artırılmalı'}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 p-3 rounded-xl bg-[var(--surface-1)] border border-[var(--border-1)]">
                        <p className="text-xs text-[var(--text-3)] mb-1">Puanlama Kuralı:</p>
                        <p className="text-xs font-mono text-[var(--text-1)]">{rec.ruleDescription}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-[var(--surface-1)] border border-[var(--border-1)]">
                        <p className="text-xs font-semibold text-[var(--text-1)]">{rec.nextTierCondition}</p>
                        {rec.actionHint && (
                          <p className="text-xs text-[var(--text-2)] mt-1.5 flex items-center gap-1">
                            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                            <span className="font-medium">{rec.actionHint}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Daha fazla göster */}
          {recommendationsSummary.recommendations.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full py-2 text-sm font-semibold text-[var(--text-2)] hover:text-[var(--text-1)] transition-colors"
            >
              {showAll
                ? 'Daha az göster'
                : `Tümünü göster (${recommendationsSummary.recommendations.length - 10} daha)`
              }
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Mini özet kartı — design system uyumlu
const MiniCard: React.FC<{
  title: string;
  value: string;
  subtitle: string;
}> = ({ title, value, subtitle }) => {
  return (
    <div className="p-4 rounded-[20px] bg-white/90 dark:bg-slate-800/70 border border-black/[0.10] dark:border-white/[0.14] shadow-[0_4px_16px_rgba(0,0,0,0.10),0_1px_4px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.45),0_1px_4px_rgba(0,0,0,0.25)]">
      <p className="text-[13px] font-semibold text-[var(--text-2)] mb-1">{title}</p>
      <p className="text-2xl font-black tabular-nums text-[var(--text-1)]">{value}</p>
      <p className="text-[11px] text-[var(--text-3)] mt-0.5">{subtitle}</p>
    </div>
  );
};

export default GorenRecommendations;
