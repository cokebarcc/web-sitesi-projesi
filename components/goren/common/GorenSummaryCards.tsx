/**
 * GÖREN Özet Kartları — Premium Design System
 *
 * Toplam puan, TR Rol Ortalaması, başarı oranı ve muaf gösterge sayısı
 * Uses g-kpi-card tokens from goren-premium.css
 */

import React, { useState } from 'react';
import { CalculationSummary } from '../types/goren.types';
import { GlassCard } from '../../ui';

interface GorenSummaryCardsProps {
  /** Hesaplama özeti */
  summary: CalculationSummary | null;
  /** Yükleme durumu */
  isLoading?: boolean;
  /** Muaf gösterge sayısı */
  muafCount?: number;
  /** Toplam gösterge sayısı (muaf için) */
  totalIndicators?: number;
  /** Admin mi? */
  isAdmin?: boolean;
  /** TR Rol Ortalaması değeri */
  trRolOrtalamasi?: number | null;
  /** TR Rol Ortalaması değiştiğinde */
  onTrRolOrtalamasiChange?: (value: number) => void;
}

export const GorenSummaryCards: React.FC<GorenSummaryCardsProps> = ({
  summary,
  isLoading = false,
  muafCount = 0,
  totalIndicators = 0,
  isAdmin = false,
  trRolOrtalamasi = null,
  onTrRolOrtalamasiChange
}) => {
  const [isEditingTrRol, setIsEditingTrRol] = useState(false);
  const [tempTrRolValue, setTempTrRolValue] = useState<string>('');

  // TR Rol düzenleme başlat
  const handleStartEdit = () => {
    setTempTrRolValue(trRolOrtalamasi?.toString() || '');
    setIsEditingTrRol(true);
  };

  // TR Rol kaydet
  const handleSaveTrRol = () => {
    const value = parseFloat(tempTrRolValue);
    if (!isNaN(value) && value >= 0 && onTrRolOrtalamasiChange) {
      onTrRolOrtalamasiChange(value);
    }
    setIsEditingTrRol(false);
  };

  // TR Rol iptal
  const handleCancelEdit = () => {
    setIsEditingTrRol(false);
    setTempTrRolValue('');
  };

  // Yükleme durumu
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className="g-kpi-card rounded-[20px] animate-pulse backdrop-blur-xl"
          >
            <div className="h-3 rounded-xl w-24 mb-3" style={{ background: 'var(--g-border)' }} />
            <div className="h-8 rounded-xl w-16 mb-2" style={{ background: 'var(--g-border)' }} />
            <div className="h-2 rounded-xl w-32" style={{ background: 'var(--g-border-light)' }} />
          </div>
        ))}
      </div>
    );
  }

  // Veri yoksa boş kartlar
  if (!summary) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          title="Toplam Puan"
          value="-"
          subtitle="Hesaplama için veri girin"
          color="indigo"
        />
        <TrRolOrtalamasiCard
          value={trRolOrtalamasi}
          isAdmin={isAdmin}
          isEditing={isEditingTrRol}
          tempValue={tempTrRolValue}
          onStartEdit={handleStartEdit}
          onSave={handleSaveTrRol}
          onCancel={handleCancelEdit}
          onTempValueChange={setTempTrRolValue}
        />
        <SummaryCard
          title="Başarı Oranı"
          value="-"
          subtitle="Performans yüzdesi"
          color="emerald"
        />
        <SummaryCard
          title="Muaf"
          value="-"
          subtitle="Muaf gösterge sayısı"
          color="violet"
        />
      </div>
    );
  }

  // Başarı oranına göre renk
  const getAchievementColor = (rate: number): 'indigo' | 'purple' | 'emerald' | 'amber' | 'rose' | 'orange' | 'violet' => {
    if (rate >= 80) return 'emerald';
    if (rate >= 60) return 'amber';
    if (rate >= 40) return 'orange';
    return 'rose';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Toplam Puan */}
      <SummaryCard
        title="Toplam Puan"
        value={summary.totalGP.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
        subtitle={`${summary.completedIndicators} göstergeden`}
        color="indigo"
        trend={summary.achievementRate >= 70 ? 'up' : summary.achievementRate >= 50 ? 'stable' : 'down'}
      />

      {/* TR Rol Ortalaması */}
      <TrRolOrtalamasiCard
        value={trRolOrtalamasi}
        isAdmin={isAdmin}
        isEditing={isEditingTrRol}
        tempValue={tempTrRolValue}
        onStartEdit={handleStartEdit}
        onSave={handleSaveTrRol}
        onCancel={handleCancelEdit}
        onTempValueChange={setTempTrRolValue}
      />

      {/* Başarı Oranı */}
      <SummaryCard
        title="Başarı Oranı"
        value={`%${summary.achievementRate.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`}
        subtitle={getAchievementLabel(summary.achievementRate)}
        color={getAchievementColor(summary.achievementRate)}
        showProgress
        progressValue={summary.achievementRate}
      />

      {/* Muaf Gösterge */}
      <SummaryCard
        title="Muaf"
        value={`${muafCount}/${totalIndicators || summary.totalIndicators}`}
        subtitle={muafCount > 0
          ? `${muafCount} gösterge muaf tutuldu`
          : 'Muaf gösterge yok'
        }
        color="violet"
      />
    </div>
  );
};

// Başarı oranına göre etiket
const getAchievementLabel = (rate: number): string => {
  if (rate >= 90) return 'Mükemmel performans';
  if (rate >= 80) return 'Çok iyi performans';
  if (rate >= 70) return 'İyi performans';
  if (rate >= 60) return 'Orta performans';
  if (rate >= 50) return 'Geliştirilmeli';
  return 'Kritik seviye';
};

// TR Rol Ortalaması Kartı
interface TrRolOrtalamasiCardProps {
  value: number | null;
  isAdmin: boolean;
  isEditing: boolean;
  tempValue: string;
  onStartEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onTempValueChange: (value: string) => void;
}

const TrRolOrtalamasiCard: React.FC<TrRolOrtalamasiCardProps> = ({
  value,
  isAdmin,
  isEditing,
  tempValue,
  onStartEdit,
  onSave,
  onCancel,
  onTempValueChange
}) => {
  return (
    <GlassCard className="h-[170px] flex flex-col justify-between">
      <div className="h-[40px] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-4 bg-rose-500 rounded-full"></div>
          <span className="text-[13px] font-semibold text-[var(--text-2)]">TR Rol Ortalaması</span>
        </div>
        {isAdmin && !isEditing && (
          <button
            onClick={onStartEdit}
            className="text-[var(--text-3)] hover:text-[var(--text-1)] transition-colors"
            title="Düzenle"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="flex-1 flex flex-col justify-center">
          <input
            type="number"
            value={tempValue}
            onChange={(e) => onTempValueChange(e.target.value)}
            className="w-full rounded-lg px-3 py-2 text-2xl font-black text-[var(--text-1)] bg-[var(--surface-2)] border border-[var(--border-1)] outline-none focus:border-rose-500"
            placeholder="0"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSave();
              if (e.key === 'Escape') onCancel();
            }}
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={onSave}
              className="flex-1 h-[32px] text-xs font-bold rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors"
            >
              Kaydet
            </button>
            <button
              onClick={onCancel}
              className="flex-1 h-[32px] text-xs font-bold rounded-lg bg-[var(--surface-2)] text-[var(--text-2)] border border-[var(--border-1)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              İptal
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center">
          <span className="text-3xl lg:text-4xl font-black tabular-nums text-[var(--text-1)]">
            {value !== null ? value.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : '-'}
          </span>
          <span className="text-[11px] text-[var(--text-3)] mt-1">
            {value !== null ? 'Türkiye rol ortalaması' : 'Henüz belirlenmedi'}
          </span>
        </div>
      )}
    </GlassCard>
  );
};

// Tek kart bileşeni
interface SummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  color?: string;
  trend?: string;
  showProgress?: boolean;
  progressValue?: number;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  showProgress,
  progressValue = 0
}) => {
  return (
    <GlassCard className="h-[170px] flex flex-col justify-between">
      <div className="h-[40px] flex items-center gap-2">
        <div className="w-1.5 h-4 bg-rose-500 rounded-full"></div>
        <span className="text-[13px] font-semibold text-[var(--text-2)]">{title}</span>
      </div>
      <div className="flex-1 flex flex-col justify-center">
        <span className="text-3xl lg:text-4xl font-black tabular-nums text-[var(--text-1)]">
          {value}
        </span>
        <span className="text-[11px] text-[var(--text-3)] mt-1">{subtitle}</span>
        {showProgress && (
          <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
            <div
              className="h-full rounded-full bg-rose-500 transition-all duration-500"
              style={{ width: `${Math.min(progressValue, 100)}%` }}
            />
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default GorenSummaryCards;
