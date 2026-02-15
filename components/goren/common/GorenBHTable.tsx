/**
 * GÖREN Başhekimlik (BH) Tablosu
 *
 * Excel benzeri profesyonel tablo tasarımı - Dark tema
 * Satıra tıklayınca genişleyen hesaplama detayı
 */

import React, { useState, useMemo } from 'react';
import { BH_INDICATOR_DETAILS, IndicatorDetail } from '../../../src/config/goren/bhIndicatorDetails';
import { getAppendixData, AppendixData } from '../../../src/config/goren/bhAppendixData';
import { InstitutionType, ScoreRecommendation } from '../types/goren.types';
import { getIndicatorsByCategory } from '../../../src/config/goren';
import { GlassCard } from '../../ui';

interface BHTableRow {
  sira: number;
  gostergeAdi: string;
  birim: string;
  a: number | string | null;
  b: number | string | null;
  donemIci: number | string | null;
  trRolOrtalama: number | string | null;
  donemIciPuan: number | string | null;
  maxPuan: number;
  muaf: number | string | null;
}

interface GorenBHTableProps {
  data: BHTableRow[];
  totalGP: number;
  isLoading?: boolean;
  moduleType?: InstitutionType;
  recommendations?: ScoreRecommendation[];
}

// EK Modal Bileşeni
const AppendixModal: React.FC<{
  appendix: AppendixData | null;
  onClose: () => void;
}> = ({ appendix, onClose }) => {
  if (!appendix) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[80vh] rounded-[20px] shadow-2xl overflow-hidden backdrop-blur-xl"
        style={{ background: 'var(--surface-1)', borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border-1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b backdrop-blur-xl" style={{ background: 'var(--surface-2)', borderColor: 'var(--border-1)' }}>
          <h3 className="text-[15px] font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}><div className="w-1.5 h-4 bg-rose-500 rounded-full"></div>{appendix.title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[var(--surface-hover)] transition-colors"
          >
            <svg className="w-5 h-5" style={{ color: 'var(--text-3)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* İçerik */}
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
          <pre className="text-sm whitespace-pre-wrap break-all font-mono leading-relaxed" style={{ color: 'var(--text-2)' }}>
            {appendix.content}
          </pre>
        </div>
      </div>
    </div>
  );
};

/**
 * Registry'deki IndicatorDefinition'dan detay paneli için IndicatorDetail objesi oluştur
 */
function buildIndicatorDetailFromRegistry(sira: number, moduleType: InstitutionType): IndicatorDetail | undefined {
  const indicators = getIndicatorsByCategory(moduleType);
  // Sıra numarasına göre gösterge bul - code'un sonundaki sayıyı kontrol et
  const indicator = indicators.find(ind => {
    const match = ind.code.match(/-(\d+)$/);
    return match && parseInt(match[1]) === sira;
  });

  if (!indicator) return undefined;

  return {
    code: indicator.code,
    name: indicator.name,
    unit: indicator.unitLabel || indicator.unit,
    source: indicator.source,
    hbysCalculable: indicator.hbysCalculable,
    maxPoints: indicator.maxPoints,
    acceptedDate: '',
    parameters: indicator.parameters.map(p => ({
      key: p.key,
      name: p.label,
      description: p.description || '',
      calculation: p.description || ''
    })),
    gdFormula: `GD = ${indicator.gdFormula}`,
    scoringRules: indicator.gpRules.map(r => ({
      condition: r.condition,
      points: r.points
    })),
    notes: indicator.notes
  };
}

export const GorenBHTable: React.FC<GorenBHTableProps> = ({
  data,
  totalGP,
  isLoading = false,
  moduleType = 'BH',
  recommendations = []
}) => {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [activeAppendix, setActiveAppendix] = useState<AppendixData | null>(null);

  // Modül tipine göre gösterge detaylarını hazırla
  const getIndicatorDetail = useMemo(() => {
    if (moduleType === 'BH') {
      // BH için mevcut detaylı veriyi kullan
      return (sira: number) => BH_INDICATOR_DETAILS[sira];
    }
    // Diğer modüller için registry'den oluştur
    const cache: Record<number, IndicatorDetail | undefined> = {};
    return (sira: number) => {
      if (!(sira in cache)) {
        cache[sira] = buildIndicatorDetailFromRegistry(sira, moduleType);
      }
      return cache[sira];
    };
  }, [moduleType]);

  // EK butonuna tıklama
  const handleAppendixClick = (appendixId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const data = getAppendixData(appendixId);
    if (data) {
      setActiveAppendix(data);
    }
  };

  // Yükleme durumu
  if (isLoading) {
    return (
      <div className="g-section-card rounded-[20px] overflow-hidden">
        <div className="p-6 animate-pulse">
          <div className="h-5 bg-[var(--surface-2)] rounded-xl w-64 mb-4" />
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="flex gap-4 py-3 border-b border-[var(--border-1)]">
              <div className="h-4 bg-[var(--surface-2)] rounded-xl w-8" />
              <div className="h-4 bg-[var(--surface-2)] rounded-xl flex-1" />
              <div className="h-4 bg-[var(--surface-2)] rounded-xl w-20" />
              <div className="h-4 bg-[var(--surface-2)] rounded-xl w-20" />
              <div className="h-4 bg-[var(--surface-2)] rounded-xl w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Değeri formatla
  const formatValue = (val: number | string | null | undefined): string => {
    if (val === null || val === undefined || val === '') return '';
    if (typeof val === 'number') {
      return val.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
    }
    return String(val);
  };

  // Satıra tıklama
  const handleRowClick = (sira: number) => {
    setExpandedRow(expandedRow === sira ? null : sira);
  };

  return (
    <>
      {/* EK Modal */}
      <AppendixModal
        appendix={activeAppendix}
        onClose={() => setActiveAppendix(null)}
      />

      <div className="g-section-card rounded-[20px] overflow-hidden">
        {/* Tablo */}
        <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          {/* Başlık */}
          <thead>
            <tr className="bg-[var(--g-accent,#4472C4)] text-white sticky top-0 z-10 backdrop-blur-xl">
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-12">#</th>
              <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)]">Gösterge Adı</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-32 whitespace-nowrap">Birim</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-28">A</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-28">B</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-28 whitespace-nowrap">Dönem İçi</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-32 whitespace-nowrap">TR Rol Ort.</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-28 whitespace-nowrap">Fark</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] border-r border-r-[var(--g-accent-hover,#3563b5)] w-32 whitespace-nowrap">Dönem İçi Puan</th>
              <th className="px-5 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-white border-b border-[var(--table-separator)] w-20">Muaf</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-5 py-12 text-center text-[13px] text-[var(--text-muted)]">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-10 h-10 text-[var(--text-muted)]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium">Veri yüklenmedi</span>
                    <span className="text-xs text-[var(--text-muted)]/70">Excel dosyası yükleyerek başlayın</span>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => {
                const isMuaf = row.muaf === 1;
                const hasData = typeof row.donemIciPuan === 'number';
                // Muaf değilse ve puanı yoksa 0 göster, muafsa boş kalsın
                const puan = hasData ? (row.donemIciPuan as number) : (isMuaf ? null : 0);
                const maxPuan = row.maxPuan || 4;
                const isExpanded = expandedRow === row.sira;
                const indicatorDetail = getIndicatorDetail(row.sira);

                // Puan badge rengi
                const getPuanBadge = () => {
                  // Muaf ve veri yoksa boş bırak
                  if (isMuaf && !hasData) return null;

                  const displayPuan = puan ?? 0;
                  const isFullScore = displayPuan === maxPuan;
                  const isZero = displayPuan === 0;

                  if (isFullScore) {
                    return (
                      <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded bg-emerald-500 text-white text-sm font-medium">
                        {displayPuan}
                      </span>
                    );
                  } else if (isZero) {
                    return (
                      <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded bg-red-500 text-white text-sm font-medium">
                        {displayPuan}
                      </span>
                    );
                  } else {
                    return (
                      <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded bg-orange-400 text-white text-sm font-medium">
                        {displayPuan}
                      </span>
                    );
                  }
                };

                // Muaf badge
                const getMuafBadge = () => {
                  if (!row.muaf && row.muaf !== 0) return '';
                  const val = typeof row.muaf === 'number' ? row.muaf : 0;
                  if (val === 0) {
                    return (
                      <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded bg-gray-500 text-white text-sm font-medium">
                        {val}
                      </span>
                    );
                  }
                  return (
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded bg-violet-500 text-white text-sm font-medium">
                      {val}
                    </span>
                  );
                };

                return (
                  <React.Fragment key={row.sira}>
                    {/* Ana Satır */}
                    <tr
                      onClick={() => handleRowClick(row.sira)}
                      className={`border-b border-[var(--border-1)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer min-h-[44px] ${
                        idx % 2 === 0 ? '' : 'bg-[var(--table-zebra,var(--surface-2))]'
                      } ${isExpanded ? 'bg-indigo-500/10' : ''}`}
                    >
                      {/* Sıra */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        <div className="flex items-center justify-center gap-1">
                          <svg
                            className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                            style={{ color: 'var(--text-3)' }}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                          <span className="text-[13px] font-semibold text-[var(--text-1)]">{row.sira}</span>
                        </div>
                      </td>

                      {/* Gösterge Adı */}
                      <td className="px-5 py-3 border-r border-[var(--border-1)]">
                        <span className="text-[13px] font-semibold text-[var(--text-1)]">{row.gostergeAdi}</span>
                      </td>

                      {/* Birim */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)] whitespace-nowrap">
                        <span className="text-[13px] font-semibold text-[var(--text-1)]">{row.birim || '-'}</span>
                      </td>

                      {/* A */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        <span className="text-[13px] font-semibold text-[var(--text-1)]">{formatValue(row.a)}</span>
                      </td>

                      {/* B */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        <span className="text-[13px] font-semibold text-[var(--text-1)]">{formatValue(row.b)}</span>
                      </td>

                      {/* Dönem İçi */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        <span className="text-[13px] font-semibold text-[var(--text-1)]">{formatValue(row.donemIci)}</span>
                      </td>

                      {/* TR Rol Ortalama */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        <span className="text-[13px] font-semibold text-[var(--text-1)]">{formatValue(row.trRolOrtalama)}</span>
                      </td>

                      {/* Fark (Dönem İçi - TR Rol Ort.) */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        {(() => {
                          const donemIciVal = typeof row.donemIci === 'number' ? row.donemIci : parseFloat(String(row.donemIci));
                          const trRolVal = typeof row.trRolOrtalama === 'number' ? row.trRolOrtalama : parseFloat(String(row.trRolOrtalama));
                          if (isNaN(donemIciVal) || isNaN(trRolVal)) return <span className="text-[13px] font-semibold" style={{ color: 'var(--text-2)' }}>-</span>;
                          const fark = donemIciVal - trRolVal;
                          return (
                            <span className="text-[13px] font-semibold text-[var(--text-1)]">
                              {fark > 0 ? '+' : ''}{fark.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                            </span>
                          );
                        })()}
                      </td>

                      {/* Dönem İçi Puan */}
                      <td className="px-5 py-3 text-center border-r border-[var(--border-1)]">
                        {getPuanBadge()}
                      </td>

                      {/* Muaf */}
                      <td className="px-5 py-3 text-center">
                        {getMuafBadge()}
                      </td>
                    </tr>

                    {/* Genişletilmiş Detay Satırı */}
                    {isExpanded && indicatorDetail && (
                      <tr style={{ background: 'var(--g-surface-sunken)' }}>
                        <td colSpan={10} className="p-0">
                          <div className="g-detail-panel">
                            {/* Başlık */}
                            <div className="flex items-start justify-between mb-6">
                              <div>
                                <h4 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
                                  <span className="text-indigo-600 dark:text-indigo-400">{indicatorDetail.code}</span>
                                  <span>—</span>
                                  <span>{indicatorDetail.name}</span>
                                </h4>
                                <div className="flex items-center gap-4 mt-2 text-sm" style={{ color: 'var(--text-3)' }}>
                                  <span>Birim: <span style={{ color: 'var(--text-2)' }}>{indicatorDetail.unit}</span></span>
                                  <span>•</span>
                                  <span>Kaynak: <span style={{ color: 'var(--text-2)' }}>{indicatorDetail.source}</span></span>
                                  <span>•</span>
                                  <span>HBYS Hesaplayabilir: <span className={indicatorDetail.hbysCalculable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{indicatorDetail.hbysCalculable ? 'Evet' : 'Hayır'}</span></span>
                                  <span>•</span>
                                  <span>Maksimum Puan: <span className="text-amber-600 dark:text-amber-400 font-bold">{indicatorDetail.maxPoints}</span></span>
                                </div>
                              </div>
                              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Kabul Tarihi: {indicatorDetail.acceptedDate}</span>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                              {/* Parametreler */}
                              <div className="space-y-4">
                                {indicatorDetail.parameters.map((param, pIdx) => (
                                  <div key={pIdx} className="rounded-xl p-4" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-1)' }}>
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-200 dark:bg-indigo-500/30 text-indigo-800 dark:text-indigo-300 font-bold text-lg border border-indigo-300 dark:border-indigo-500/40">
                                        {param.key}
                                      </span>
                                      <span className="font-semibold" style={{ color: 'var(--text-1)' }}>{param.name}</span>
                                    </div>
                                    <p className="text-sm mb-2" style={{ color: 'var(--text-3)' }}>
                                      <span style={{ color: 'var(--text-muted)' }}>Tanım: </span>
                                      {param.description}
                                    </p>
                                    <p className="text-sm" style={{ color: 'var(--text-3)' }}>
                                      <span style={{ color: 'var(--text-muted)' }}>Hesaplama: </span>
                                      {param.calculation}
                                    </p>
                                  </div>
                                ))}

                                {/* Gösterge Değeri Formülü */}
                                <div className="bg-gradient-to-br from-emerald-100 to-teal-50 dark:from-emerald-500/20 dark:to-teal-500/10 rounded-xl p-4 border-2 border-emerald-300 dark:border-emerald-500/35 shadow-sm">
                                  <h5 className="text-emerald-800 dark:text-emerald-300 font-bold mb-2 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    Gösterge Değeri (GD)
                                  </h5>
                                  <p className="font-mono text-lg rounded-lg px-4 py-2 inline-block" style={{ color: 'var(--text-1)', background: 'var(--surface-1)' }}>
                                    {indicatorDetail.gdFormula}
                                  </p>
                                  {indicatorDetail.gdDescription && (
                                    <p className="text-emerald-600/70 dark:text-emerald-300/70 text-sm mt-2 italic">
                                      {indicatorDetail.gdDescription}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Puanlama Tablosu */}
                              <div>
                                <div className="bg-gradient-to-br from-amber-100 to-yellow-50 dark:from-amber-500/20 dark:to-yellow-500/10 rounded-xl p-4 border-2 border-amber-300 dark:border-amber-500/35 shadow-sm">
                                  <h5 className="text-amber-800 dark:text-amber-300 font-bold mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                    </svg>
                                    Puanlama (GP)
                                  </h5>
                                  <div className="space-y-2">
                                    {indicatorDetail.scoringRules.map((rule, rIdx) => (
                                      <div
                                        key={rIdx}
                                        className="flex items-center justify-between rounded-lg px-4 py-2"
                                        style={{ background: 'var(--surface-1)' }}
                                      >
                                        <span className="text-sm font-mono" style={{ color: 'var(--text-2)' }}>{rule.condition}</span>
                                        <span className={`font-bold text-lg px-3 py-1 rounded-lg shadow-sm ${
                                          rule.points === indicatorDetail.maxPoints
                                            ? 'bg-emerald-200 dark:bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40'
                                            : rule.points === 0
                                              ? 'bg-rose-200 dark:bg-rose-500/30 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/40'
                                              : 'bg-amber-200 dark:bg-amber-500/30 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40'
                                        }`}>
                                          GP = {rule.points}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Notlar */}
                                {indicatorDetail.notes && (
                                  <div className="mt-4 rounded-xl p-4" style={{ background: 'var(--surface-2)', border: '1px solid var(--border-1)' }}>
                                    <h5 className="font-semibold mb-2 flex items-center gap-2" style={{ color: 'var(--text-3)' }}>
                                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                      Not
                                    </h5>
                                    <p className="text-sm" style={{ color: 'var(--text-3)' }}>{indicatorDetail.notes}</p>
                                  </div>
                                )}

                                {/* EK Referansları */}
                                {indicatorDetail.appendix && indicatorDetail.appendix.length > 0 && (
                                  <div className="mt-4 bg-gradient-to-br from-indigo-100 to-blue-50 dark:from-indigo-500/20 dark:to-blue-500/10 rounded-xl p-4 border-2 border-indigo-300 dark:border-indigo-500/35 shadow-sm">
                                    <h5 className="text-indigo-800 dark:text-indigo-300 font-bold mb-3 flex items-center gap-2">
                                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                      </svg>
                                      Ekler
                                    </h5>
                                    <div className="flex flex-wrap gap-2">
                                      {indicatorDetail.appendix.map((ekId) => (
                                        <button
                                          key={ekId}
                                          onClick={(e) => handleAppendixClick(ekId, e)}
                                          className="px-4 py-2 bg-indigo-200 dark:bg-indigo-500/30 hover:bg-indigo-300 dark:hover:bg-indigo-500/40 text-indigo-800 dark:text-indigo-200 hover:text-indigo-900 dark:hover:text-white rounded-lg font-semibold text-sm transition-all flex items-center gap-2 border border-indigo-300 dark:border-indigo-500/40 shadow-sm"
                                        >
                                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                          </svg>
                                          {ekId}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Puan İyileştirme Önerisi */}
                            {(() => {
                              const rec = recommendations.find(r => r.sira === row.sira);
                              if (!rec || rec.pointsGainable <= 0) return null;

                              const priorityColors: Record<string, { bg: string; border: string; text: string; label: string }> = {
                                critical: { bg: 'bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-500/20 dark:to-pink-500/15', border: 'border-rose-400 dark:border-rose-500/40', text: 'text-rose-700 dark:text-rose-300', label: 'Kritik' },
                                high: { bg: 'bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-500/20 dark:to-amber-500/15', border: 'border-orange-400 dark:border-orange-500/40', text: 'text-orange-700 dark:text-orange-300', label: 'Yüksek' },
                                medium: { bg: 'bg-gradient-to-br from-amber-100 to-yellow-100 dark:from-amber-500/20 dark:to-yellow-500/15', border: 'border-amber-400 dark:border-amber-500/40', text: 'text-amber-700 dark:text-amber-300', label: 'Orta' },
                                low: { bg: 'bg-gradient-to-br from-slate-100 to-gray-100 dark:from-slate-500/20 dark:to-gray-500/15', border: 'border-slate-400 dark:border-slate-500/40', text: 'text-slate-700 dark:text-slate-300', label: 'Düşük' }
                              };
                              const pStyle = priorityColors[rec.priority] || priorityColors.medium;

                              return (
                                <div className={`mt-6 ${pStyle.bg} rounded-xl p-4 border-2 ${pStyle.border} shadow-md`}>
                                  <h5 className={`${pStyle.text} font-semibold mb-3 flex items-center gap-2`}>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                    Puan İyileştirme Önerisi
                                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${pStyle.bg} ${pStyle.text} border ${pStyle.border}`}>
                                      {pStyle.label} Öncelik
                                    </span>
                                  </h5>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                                    {/* Mevcut Durum */}
                                    <div className="rounded-lg p-3" style={{ background: 'var(--surface-1)' }}>
                                      <span className="text-xs block mb-1" style={{ color: 'var(--text-muted)' }}>Mevcut Puan</span>
                                      <span className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>{rec.currentGP} <span className="text-sm" style={{ color: 'var(--text-3)' }}>/ {rec.maxPoints}</span></span>
                                    </div>
                                    {/* Kazanılacak Puan */}
                                    <div className="rounded-lg p-3" style={{ background: 'var(--surface-1)' }}>
                                      <span className="text-xs block mb-1" style={{ color: 'var(--text-muted)' }}>Kazanılacak Puan</span>
                                      <span className={`text-lg font-bold ${pStyle.text}`}>+{rec.pointsGainable}</span>
                                    </div>
                                    {/* Hedef Puan */}
                                    <div className="rounded-lg p-3" style={{ background: 'var(--surface-1)' }}>
                                      <span className="text-xs block mb-1" style={{ color: 'var(--text-muted)' }}>Hedef Puan</span>
                                      <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{rec.targetGP} <span className="text-sm" style={{ color: 'var(--text-3)' }}>/ {rec.maxPoints}</span></span>
                                    </div>
                                  </div>

                                  {/* GD Bilgileri */}
                                  {rec.currentGD !== null && rec.targetGD !== null && (
                                    <div className="rounded-lg p-3 mb-3 flex items-center gap-3" style={{ background: 'var(--surface-1)' }}>
                                      <span className="text-sm" style={{ color: 'var(--text-3)' }}>GD:</span>
                                      <span className="text-sm font-mono" style={{ color: 'var(--text-1)' }}>{rec.currentGD.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</span>
                                      <svg className="w-4 h-4" style={{ color: 'var(--text-muted)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                      </svg>
                                      <span className={`text-sm font-mono font-bold ${pStyle.text}`}>{rec.targetGD.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}</span>
                                      <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>(fark: {Math.abs(rec.gdGap!).toLocaleString('tr-TR', { maximumFractionDigits: 2 })})</span>
                                    </div>
                                  )}

                                  {/* Koşul */}
                                  <div className="rounded-lg p-3 mb-3" style={{ background: 'var(--surface-1)' }}>
                                    <span className="text-xs block mb-1" style={{ color: 'var(--text-muted)' }}>Bir Sonraki Kademe</span>
                                    <span className="text-sm font-medium" style={{ color: 'var(--text-1)' }}>{rec.nextTierCondition}</span>
                                  </div>

                                  {/* Aksiyon Önerisi */}
                                  {rec.actionHint && (
                                    <div className="bg-gradient-to-r from-cyan-100 to-sky-50 dark:from-cyan-500/15 dark:to-sky-500/10 border-2 border-cyan-300 dark:border-cyan-500/35 rounded-lg p-3 shadow-sm">
                                      <div className="flex items-start gap-2">
                                        <svg className="w-5 h-5 text-cyan-700 dark:text-cyan-300 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                        </svg>
                                        <div>
                                          <span className="text-xs text-cyan-700 dark:text-cyan-400 font-semibold block mb-0.5">Ne Yapılmalı?</span>
                                          <span className="text-sm font-medium text-cyan-800 dark:text-cyan-200">{rec.actionHint}</span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
          {/* Toplam Satırı */}
          {data.length > 0 && (
            <tfoot>
              <tr className="bg-[var(--g-accent,#4472C4)] text-white font-medium">
                <td colSpan={8} className="px-5 py-3 text-right border-r border-[var(--g-accent-hover,#3563b5)]">
                  <span className="text-[13px] font-semibold text-white">TOPLAM PUAN</span>
                </td>
                <td className="px-5 py-3 text-center border-r border-[var(--g-accent-hover,#3563b5)]">
                  <span className="text-lg font-semibold">
                    {Math.round(totalGP)}
                  </span>
                </td>
                <td className="px-5 py-3"></td>
              </tr>
            </tfoot>
          )}
        </table>
        </div>
      </div>
    </>
  );
};

export default GorenBHTable;
