import React from 'react';

interface MedisLogoProps {
  /** Kare kutu boyutu (px). Default: 40 */
  size?: number;
  /** Animasyonları aktif et. Default: true */
  animated?: boolean;
  className?: string;
}

/**
 * MEDİS — Nabız çizgisi (EKG) şeklinde M harfi logosu.
 * Ortak bileşen: sidebar, login, map dashboard vb. hepsinde kullanılır.
 */
const MedisLogo: React.FC<MedisLogoProps> = ({
  size = 40,
  animated = true,
  className = '',
}) => {
  // SVG, kare kutunun %70'i kadar olsun
  const svgSize = Math.round(size * 0.6);
  const uid = React.useId().replace(/:/g, '');

  return (
    <div
      className={`medis-brand-logo ${className}`}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.3) }}
    >
      {animated && (
        <div
          className="medis-brand-pulse"
          style={{ borderRadius: Math.round(size * 0.3) + 4 }}
        />
      )}
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 40 32"
        fill="none"
        className="medis-brand-svg"
      >
        <defs>
          <linearGradient id={`m-grad-${uid}`} x1="0" y1="16" x2="40" y2="16">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <path
          d="M0 18 H8 L12 26 L16 4 L20 28 L24 6 L28 26 L32 18 H40"
          stroke={`url(#m-grad-${uid})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          className={animated ? 'medis-brand-heartbeat' : ''}
        />
      </svg>
    </div>
  );
};

export default MedisLogo;
