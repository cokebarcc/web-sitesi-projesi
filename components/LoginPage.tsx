import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail, fetchSignInMethodsForEmail } from 'firebase/auth';
import { auth } from '../firebase';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isDark, setIsDark] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const t = document.documentElement.getAttribute('data-theme');
      setIsDark(t !== 'light');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // Trigger entrance animation
    requestAnimationFrame(() => setMounted(true));
    return () => obs.disconnect();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLoginSuccess();
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/user-not-found') setError('Kullanıcı bulunamadı.');
      else if (err.code === 'auth/wrong-password') setError('Hatalı şifre.');
      else if (err.code === 'auth/invalid-email') setError('Geçersiz e-posta adresi.');
      else if (err.code === 'auth/invalid-credential') setError('Geçersiz kullanıcı adı veya şifre.');
      else setError('Giriş yapılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!email) { setError('Lütfen e-posta adresinizi girin.'); return; }
    setIsLoading(true);
    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);
      if (methods.length === 0) {
        setError('Bu e-posta adresi ile kayıtlı bir kullanıcı bulunmamaktadır.');
        setIsLoading(false);
        return;
      }
      await sendPasswordResetEmail(auth, email);
      setSuccess('Şifre sıfırlama linki e-posta adresinize gönderildi!');
      setTimeout(() => { setShowForgotPassword(false); setSuccess(''); }, 3000);
    } catch (err: any) {
      console.error('Password reset error:', err);
      if (err.code === 'auth/user-not-found') setError('Bu e-posta adresi ile kayıtlı bir kullanıcı bulunmamaktadır.');
      else if (err.code === 'auth/invalid-email') setError('Geçersiz e-posta adresi.');
      else setError('Şifre sıfırlama linki gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  /* ── tokens ── */
  const t = {
    bg:      isDark ? '#0C0C12' : '#F4F0F3',
    card:    isDark ? '#16161E' : '#FCFCFD',
    text:    isDark ? '#EAEAEE' : '#0E0E14',
    sub:     isDark ? '#62626E' : '#8C8C95',
    muted:   isDark ? '#4A4A56' : '#B0B0BA',
    accent:  '#F25DCE',
    accent2: '#7792A9',
    stroke:  isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
    shadow:  isDark
      ? '0 40px 100px rgba(0,0,0,0.50), 0 8px 32px rgba(0,0,0,0.30)'
      : '0 40px 100px rgba(14,14,20,0.08), 0 8px 32px rgba(14,14,20,0.04)',
    btnBg:   isDark
      ? 'linear-gradient(180deg, #E8E8EC 0%, #D0D0D8 100%)'
      : 'linear-gradient(180deg, #0E0E14 0%, #1C1C28 100%)',
    btnText: isDark ? '#0E0E14' : '#FFFFFF',
    btnShadow: isDark
      ? '0 4px 16px rgba(232,232,236,0.15)'
      : '0 4px 16px rgba(14,14,20,0.18), 0 1px 3px rgba(14,14,20,0.10)',
    btnHoverShadow: isDark
      ? '0 8px 28px rgba(232,232,236,0.22), 0 2px 8px rgba(232,232,236,0.10)'
      : '0 8px 28px rgba(14,14,20,0.22), 0 2px 8px rgba(14,14,20,0.10)',
    inputBg: isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF',
    inputBorder: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(14,14,20,0.08)',
    inputFocusBorder: '#F25DCE',
    inputFocusRing: isDark ? 'rgba(242,93,206,0.15)' : 'rgba(242,93,206,0.12)',
  };

  const ease = 'cubic-bezier(0.4, 0, 0.2, 1)';

  /* ── input class ── */
  const inputCls = [
    'w-full h-[48px] px-5 rounded-full text-[15px] outline-none',
    'border transition-all duration-[250ms]',
  ].join(' ');

  const inputStyle: React.CSSProperties = {
    background: t.inputBg,
    borderColor: t.inputBorder,
    color: t.text,
    transitionTimingFunction: ease,
  };

  const inputFocusHandler = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = t.inputFocusBorder;
    e.target.style.boxShadow = `0 0 0 4px ${t.inputFocusRing}`;
  };
  const inputBlurHandler = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = t.inputBorder;
    e.target.style.boxShadow = 'none';
  };

  /* ── entrance animation style ── */
  const entrance = (delay: number): React.CSSProperties => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 0.7s ${ease} ${delay}s, transform 0.7s ${ease} ${delay}s`,
  });

  return (
    <div
      className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 lg:p-8"
      style={{
        background: t.bg,
        fontFamily: "'Inter', 'Manrope', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* ── BG blobs ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top-right: mor-pembe */}
        <div
          className="absolute w-[700px] h-[700px] rounded-full"
          style={{
            top: '-15%',
            right: '-10%',
            background: isDark
              ? 'radial-gradient(circle, rgba(242,93,206,0.07) 0%, rgba(180,60,200,0.03) 40%, transparent 70%)'
              : 'radial-gradient(circle, rgba(242,93,206,0.14) 0%, rgba(180,60,200,0.06) 40%, transparent 70%)',
            filter: 'blur(100px)',
          }}
        />
        {/* Bottom-left: mavi-lila */}
        <div
          className="absolute w-[700px] h-[700px] rounded-full"
          style={{
            bottom: '-20%',
            left: '-12%',
            background: isDark
              ? 'radial-gradient(circle, rgba(119,146,169,0.08) 0%, rgba(100,100,220,0.03) 40%, transparent 70%)'
              : 'radial-gradient(circle, rgba(119,146,169,0.14) 0%, rgba(100,100,220,0.06) 40%, transparent 70%)',
            filter: 'blur(110px)',
          }}
        />
      </div>

      {/* ── Main card ── */}
      <div
        className="relative z-10 w-full max-w-[1120px] grid grid-cols-1 lg:grid-cols-2 overflow-hidden"
        style={{
          borderRadius: 32,
          minHeight: 640,
          background: t.card,
          border: `1px solid ${t.stroke}`,
          boxShadow: t.shadow,
          ...entrance(0),
        }}
      >

        {/* ════════════════════════════════════════════ */}
        {/* LEFT — Form                                 */}
        {/* ════════════════════════════════════════════ */}
        <div className="medis-left-panel flex flex-col justify-center px-8 sm:px-12 lg:pl-16 lg:pr-14 py-12 lg:py-16">

          {/* Brand — MEDİS animated logo (M harfi) */}
          <div className="flex items-center gap-3.5 mb-14" style={entrance(0.08)}>
            <div className="medis-brand-logo">
              {/* Animated pulse ring */}
              <div className="medis-brand-pulse" />
              {/* Nabız çizgisi şeklinde M harfi — EKG + Marka */}
              <svg width="28" height="28" viewBox="0 0 40 32" fill="none" className="medis-brand-svg">
                <defs>
                  <linearGradient id="brand-m-grad" x1="0" y1="16" x2="40" y2="16">
                    <stop offset="0%" stopColor="#A855F7" />
                    <stop offset="50%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                {/* Düz çizgi → M şeklinde nabız vuruşu → düz çizgi */}
                <path
                  d="M0 18 H8 L12 26 L16 4 L20 28 L24 6 L28 26 L32 18 H40"
                  stroke="url(#brand-m-grad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  className="medis-brand-heartbeat"
                />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[20px] font-extrabold tracking-tight leading-none" style={{ color: t.text }}>
                MEDİS
              </span>
              <span className="text-[10px] font-medium tracking-widest uppercase" style={{ color: t.muted, marginTop: 2 }}>
                Dijital Sağlık
              </span>
            </div>
          </div>

          {/* Heading */}
          <div style={entrance(0.14)}>
            <h1
              className="text-[34px] sm:text-[38px] font-bold tracking-tight leading-[1.15] mb-2.5"
              style={{ color: t.text }}
            >
              Hoş Geldiniz
            </h1>
            <p className="text-[15px] mb-10" style={{ color: t.sub }}>
              Devam etmek için giriş yapın
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6" style={entrance(0.22)}>
            {/* Email */}
            <div>
              <label
                className="block text-[13px] font-semibold mb-2.5"
                style={{ color: t.text }}
                htmlFor="lp-email"
              >
                E-posta
              </label>
              <input
                id="lp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                style={inputStyle}
                onFocus={inputFocusHandler}
                onBlur={inputBlurHandler}
                placeholder="ornek@saglik.gov.tr"
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <label
                className="block text-[13px] font-semibold mb-2.5"
                style={{ color: t.text }}
                htmlFor="lp-password"
              >
                Şifre
              </label>
              <div className="relative">
                <input
                  id="lp-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} pr-12`}
                  style={inputStyle}
                  onFocus={inputFocusHandler}
                  onBlur={inputBlurHandler}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full"
                  style={{
                    color: t.muted,
                    transition: `color 0.2s ${ease}`,
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = t.sub; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = t.muted; }}
                >
                  {showPassword ? (
                    <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="flex items-center justify-end -mt-2">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-[13px] font-semibold"
                style={{
                  color: t.accent,
                  transition: `opacity 0.2s ${ease}`,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.75'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
              >
                Şifremi Unuttum
              </button>
            </div>

            {/* Error */}
            {error && (
              <div
                className="rounded-2xl px-4 py-3"
                style={{
                  background: isDark ? 'rgba(248,113,113,0.08)' : 'rgba(239,68,68,0.05)',
                  border: `1px solid ${isDark ? 'rgba(248,113,113,0.15)' : 'rgba(239,68,68,0.10)'}`,
                }}
              >
                <p className="text-[13px] font-medium" style={{ color: isDark ? '#f87171' : '#dc2626' }}>{error}</p>
              </div>
            )}

            {/* Success */}
            {success && (
              <div
                className="rounded-2xl px-4 py-3"
                style={{
                  background: isDark ? 'rgba(52,211,153,0.08)' : 'rgba(16,185,129,0.05)',
                  border: `1px solid ${isDark ? 'rgba(52,211,153,0.15)' : 'rgba(16,185,129,0.10)'}`,
                }}
              >
                <p className="text-[13px] font-medium" style={{ color: isDark ? '#34d399' : '#059669' }}>{success}</p>
              </div>
            )}

            {/* Primary button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-[48px] rounded-full font-semibold text-[15px] disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97]"
              style={{
                background: t.btnBg,
                color: t.btnText,
                boxShadow: t.btnShadow,
                transition: `transform 0.25s ${ease}, box-shadow 0.25s ${ease}`,
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = t.btnHoverShadow;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = t.btnShadow;
              }}
            >
              <span className="flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Giriş Yapılıyor...
                  </>
                ) : (
                  <>
                    Giriş Yap
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Footer */}
          <div
            className="mt-10 pt-6 flex items-center justify-between text-[11px]"
            style={{
              borderTop: `1px solid ${t.stroke}`,
              color: t.muted,
              ...entrance(0.32),
            }}
          >
            <span>T.C. Sağlık Bakanlığı</span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-[6px] h-[6px] rounded-full"
                style={{
                  background: '#34d399',
                  boxShadow: '0 0 6px rgba(52,211,153,0.5)',
                  animation: 'lp-pulse 2s ease-in-out infinite',
                }}
              />
              <span style={{ color: isDark ? '#34d399' : '#059669' }}>Sistem Aktif</span>
            </span>
          </div>
        </div>

        {/* ════════════════════════════════════════════ */}
        {/* RIGHT — Hero panel (Colorful Blob Style)    */}
        {/* ════════════════════════════════════════════ */}
        <div className="medis-login-hero">
          {/* Colorful gradient blobs */}
          <div className="medis-blob medis-blob--pink" />
          <div className="medis-blob medis-blob--cyan" />
          <div className="medis-blob medis-blob--purple" />
          <div className="medis-blob medis-blob--peach" />

          {/* White wash to soften blobs */}
          <div className="medis-hero-wash" />

          {/* Noise */}
          <div className="medis-hero-noise" />

          {/* Decorative floating shapes */}
          <div className="medis-shape medis-shape--1" />
          <div className="medis-shape medis-shape--2" />
          <div className="medis-shape medis-shape--3" />

          {/* Glass card with animated logo */}
          <div className="medis-hero-card" style={entrance(0.3)}>
            {/* Logo with spinning rings + floating animation */}
            <div className="medis-hero-logo-wrap">
              <div className="medis-logo-ring" />
              <div className="medis-hero-icon">
                <svg width="60" height="60" fill="none" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="logo-grad" x1="0" y1="0" x2="24" y2="24">
                      <stop offset="0%" stopColor="#A855F7" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                  <path stroke="url(#logo-grad)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3"
                    d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                </svg>
              </div>
            </div>

            <h2 className="medis-hero-title">Yapay Zekâ Destekli</h2>
            <p className="medis-hero-subtitle">Merkezi Dijital Sağlık Sistemi</p>

            {/* Feature badges with colored dots */}
            <div className="medis-hero-badges">
              <span className="medis-hero-badge">
                <span className="medis-badge-dot medis-badge-dot--ai" />
                Yapay Zekâ Analizi
              </span>
              <span className="medis-hero-badge">
                <span className="medis-badge-dot medis-badge-dot--voice" />
                Sesli Asistan
              </span>
              <span className="medis-hero-badge">
                <span className="medis-badge-dot medis-badge-dot--report" />
                Akıllı Raporlar
              </span>
            </div>

            {/* SSL */}
            <div className="medis-hero-ssl">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>256-bit SSL ile korunmaktadır</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Forgot Password Modal ── */}
      {showForgotPassword && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: isDark ? 'rgba(12,12,18,0.82)' : 'rgba(14,14,20,0.18)',
            backdropFilter: 'blur(20px) saturate(1.2)',
            WebkitBackdropFilter: 'blur(20px) saturate(1.2)',
          }}
          onClick={() => setShowForgotPassword(false)}
        >
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
          <div onClick={(e) => e.stopPropagation()}>
            <div
              className="w-full max-w-md"
              style={{
                borderRadius: 28,
                padding: 36,
                background: t.card,
                border: `1px solid ${t.stroke}`,
                boxShadow: t.shadow,
              }}
            >
              <h2 className="text-xl font-bold mb-2" style={{ color: t.text }}>
                Şifremi Unuttum
              </h2>
              <p className="text-sm mb-6" style={{ color: t.sub }}>
                E-posta adresinizi girin, şifre sıfırlama linki gönderelim.
              </p>

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-semibold mb-2.5" style={{ color: t.text }} htmlFor="lp-forgot-email">
                    E-posta Adresi
                  </label>
                  <input
                    id="lp-forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocusHandler}
                    onBlur={inputBlurHandler}
                    placeholder="ornek@saglik.gov.tr"
                    required
                    autoFocus
                  />
                </div>

                {error && (
                  <div className="rounded-2xl px-4 py-3" style={{
                    background: isDark ? 'rgba(248,113,113,0.08)' : 'rgba(239,68,68,0.05)',
                    border: `1px solid ${isDark ? 'rgba(248,113,113,0.15)' : 'rgba(239,68,68,0.10)'}`,
                  }}>
                    <p className="text-[13px] font-medium" style={{ color: isDark ? '#f87171' : '#dc2626' }}>{error}</p>
                  </div>
                )}

                {success && (
                  <div className="rounded-2xl px-4 py-3" style={{
                    background: isDark ? 'rgba(52,211,153,0.08)' : 'rgba(16,185,129,0.05)',
                    border: `1px solid ${isDark ? 'rgba(52,211,153,0.15)' : 'rgba(16,185,129,0.10)'}`,
                  }}>
                    <p className="text-[13px] font-medium" style={{ color: isDark ? '#34d399' : '#059669' }}>{success}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="flex-1 h-[48px] rounded-full font-medium"
                    style={{
                      border: `1px solid ${t.stroke}`,
                      color: t.sub,
                      background: 'transparent',
                      transition: `all 0.25s ${ease}`,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 h-[48px] rounded-full font-medium disabled:opacity-50"
                    style={{
                      background: t.btnBg,
                      color: t.btnText,
                      boxShadow: t.btnShadow,
                      transition: `transform 0.25s ${ease}, box-shadow 0.25s ${ease}`,
                    }}
                    onMouseEnter={(e) => {
                      if (!isLoading) {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = t.btnHoverShadow;
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = t.btnShadow;
                    }}
                  >
                    {isLoading ? 'Gönderiliyor...' : 'Gönder'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Keyframes ── */}
      <style>{`
        @keyframes lp-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
