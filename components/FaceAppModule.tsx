import React, { useState, useRef, useCallback, useEffect } from 'react';

interface FaceAppModuleProps {
  theme?: 'dark' | 'light';
}

interface Filter {
  id: string;
  name: string;
  category: string;
  cssFilter: string;
  overlay?: string;
  premium?: boolean;
  emoji?: string;
}

const FILTERS: Filter[] = [
  // Yaş
  { id: 'original', name: 'Orijinal', category: 'all', cssFilter: 'none', emoji: '✨' },
  { id: 'young', name: 'Gençleştir', category: 'age', cssFilter: 'brightness(1.12) contrast(0.88) saturate(1.25) blur(0.3px)', emoji: '🌟' },
  { id: 'old', name: 'Yaşlandır', category: 'age', cssFilter: 'sepia(0.35) contrast(1.25) brightness(0.87) saturate(0.85)', emoji: '👴' },
  { id: 'baby', name: 'Bebek', category: 'age', cssFilter: 'brightness(1.18) contrast(0.8) saturate(1.35) blur(0.5px)', emoji: '👶', premium: true },

  // Cinsiyet
  { id: 'female', name: 'Kadın', category: 'gender', cssFilter: 'saturate(1.45) brightness(1.06) contrast(0.95) hue-rotate(345deg)', emoji: '👩' },
  { id: 'male', name: 'Erkek', category: 'gender', cssFilter: 'contrast(1.28) saturate(0.78) brightness(0.93)', emoji: '👨' },

  // Gülümseme
  { id: 'smile', name: 'Gülümse', category: 'smile', cssFilter: 'brightness(1.08) contrast(1.05) saturate(1.1)', emoji: '😊' },
  { id: 'smile2', name: 'Büyük Gülüş', category: 'smile', cssFilter: 'brightness(1.12) contrast(1.08) saturate(1.15)', emoji: '😁', premium: true },

  // Saç
  { id: 'bald', name: 'Saçsız', category: 'hair', cssFilter: 'grayscale(0.15) contrast(1.12) brightness(0.94)', emoji: '👨‍🦲' },
  { id: 'hair-black', name: 'Siyah Saç', category: 'hair', cssFilter: 'grayscale(0.3) contrast(1.2) brightness(0.88)', emoji: '🖤' },
  { id: 'hair-blonde', name: 'Sarı Saç', category: 'hair', cssFilter: 'sepia(0.2) brightness(1.1) saturate(0.9) hue-rotate(15deg)', emoji: '👱' },
  { id: 'hair-red', name: 'Kızıl Saç', category: 'hair', cssFilter: 'hue-rotate(330deg) saturate(1.8) brightness(0.95)', emoji: '🔴', premium: true },
  { id: 'hair-purple', name: 'Mor Saç', category: 'hair', cssFilter: 'hue-rotate(270deg) saturate(2) brightness(0.9)', emoji: '💜', premium: true },
  { id: 'hair-blue', name: 'Mavi Saç', category: 'hair', cssFilter: 'hue-rotate(200deg) saturate(1.8) brightness(0.85)', emoji: '💙', premium: true },

  // Sakal
  { id: 'beard-full', name: 'Tam Sakal', category: 'beard', cssFilter: 'contrast(1.15) brightness(0.91) saturate(0.9)', emoji: '🧔' },
  { id: 'beard-light', name: 'Hafif Sakal', category: 'beard', cssFilter: 'contrast(1.08) brightness(0.95)', emoji: '🧔‍♂️' },
  { id: 'no-beard', name: 'Tıraşlı', category: 'beard', cssFilter: 'brightness(1.05) contrast(0.95) saturate(1.05)', emoji: '😶' },

  // Makyaj
  { id: 'makeup-natural', name: 'Doğal', category: 'makeup', cssFilter: 'saturate(1.3) brightness(1.04) contrast(0.97)', emoji: '💄' },
  { id: 'makeup-bold', name: 'Cesur', category: 'makeup', cssFilter: 'saturate(1.8) contrast(1.15) hue-rotate(345deg)', emoji: '💋', premium: true },
  { id: 'makeup-nude', name: 'Nud', category: 'makeup', cssFilter: 'saturate(0.9) brightness(1.08) contrast(0.93)', emoji: '🌸' },
  { id: 'makeup-gothic', name: 'Gotik', category: 'makeup', cssFilter: 'contrast(1.4) saturate(0.6) brightness(0.82)', emoji: '🖤', premium: true },

  // Filtreler
  { id: 'bw', name: 'Siyah/Beyaz', category: 'filters', cssFilter: 'grayscale(1)', emoji: '⬛' },
  { id: 'vintage', name: 'Vintage', category: 'filters', cssFilter: 'sepia(0.55) contrast(1.12) saturate(0.85) brightness(0.95)', emoji: '📷' },
  { id: 'warm', name: 'Sıcak', category: 'filters', cssFilter: 'sepia(0.2) saturate(1.4) brightness(1.05) hue-rotate(5deg)', emoji: '🌅' },
  { id: 'cool', name: 'Soğuk', category: 'filters', cssFilter: 'saturate(0.9) hue-rotate(180deg) brightness(0.95) contrast(1.05)', emoji: '❄️' },
  { id: 'neon', name: 'Neon', category: 'filters', cssFilter: 'saturate(3) brightness(1.2) contrast(1.3) hue-rotate(30deg)', emoji: '🌈', premium: true },
  { id: 'dramatic', name: 'Dramatik', category: 'filters', cssFilter: 'contrast(1.6) brightness(0.85) saturate(1.2)', emoji: '🎭' },
  { id: 'soft', name: 'Yumuşak', category: 'filters', cssFilter: 'brightness(1.1) contrast(0.85) saturate(1.1) blur(0.4px)', emoji: '☁️' },

  // Hollywood
  { id: 'hollywood-classic', name: 'Klasik', category: 'hollywood', cssFilter: 'sepia(0.7) contrast(1.2) brightness(1.1)', emoji: '🎬' },
  { id: 'hollywood-glamour', name: 'Glamour', category: 'hollywood', cssFilter: 'saturate(1.6) brightness(1.08) contrast(1.12)', emoji: '⭐', premium: true },
  { id: 'hollywood-noir', name: 'Noir', category: 'hollywood', cssFilter: 'grayscale(0.8) contrast(1.5) brightness(0.8)', emoji: '🎭' },
];

const CATEGORIES = [
  { id: 'all', label: 'Tümü', emoji: '✨' },
  { id: 'age', label: 'Yaş', emoji: '⏳' },
  { id: 'gender', label: 'Cinsiyet', emoji: '🔄' },
  { id: 'smile', label: 'Gülümseme', emoji: '😊' },
  { id: 'hair', label: 'Saç', emoji: '💇' },
  { id: 'beard', label: 'Sakal', emoji: '🧔' },
  { id: 'makeup', label: 'Makyaj', emoji: '💄' },
  { id: 'filters', label: 'Filtreler', emoji: '🎨' },
  { id: 'hollywood', label: 'Hollywood', emoji: '🎬' },
];

const FaceAppModule: React.FC<FaceAppModuleProps> = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<Filter>(FILTERS[0]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processProgress, setProcessProgress] = useState(0);
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonPos, setComparisonPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [appliedFilter, setAppliedFilter] = useState<Filter>(FILTERS[0]);
  const [previewFilter, setPreviewFilter] = useState<Filter | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const showNotif = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  const handleFileUpload = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      showNotif('Lütfen geçerli bir görsel yükleyin.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
      setSelectedFilter(FILTERS[0]);
      setAppliedFilter(FILTERS[0]);
      setShowComparison(false);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleFilterSelect = (filter: Filter) => {
    if (filter.premium) {
      setShowPremiumModal(true);
      return;
    }
    setSelectedFilter(filter);
    setIsProcessing(true);
    setProcessProgress(0);

    const interval = setInterval(() => {
      setProcessProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          setAppliedFilter(filter);
          return 100;
        }
        return prev + Math.random() * 20 + 5;
      });
    }, 80);
  };

  const handleDownload = () => {
    if (!uploadedImage) return;
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (appliedFilter.cssFilter !== 'none') {
        ctx.filter = appliedFilter.cssFilter;
      }
      ctx.drawImage(img, 0, 0);
      const link = document.createElement('a');
      link.download = `faceapp_${appliedFilter.id}_${Date.now()}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.click();
      showNotif('Görsel indirildi!');
    };
    img.src = uploadedImage;
  };

  const handleComparisonDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!comparisonRef.current) return;
    const rect = comparisonRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const pos = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    setComparisonPos(pos);
  };

  const filteredList = activeCategory === 'all'
    ? FILTERS
    : FILTERS.filter(f => f.category === activeCategory || f.id === 'original');

  const currentFilterStyle = previewFilter
    ? previewFilter.cssFilter
    : appliedFilter.cssFilter;

  return (
    <div style={{ background: '#0a0a0f', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>

      {/* Notification Toast */}
      {notification && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12,
          padding: '10px 20px', color: '#fff', fontSize: 14, fontWeight: 500,
          zIndex: 9999, transition: 'all 0.3s'
        }}>
          {notification}
        </div>
      )}

      {/* Premium Modal */}
      {showPremiumModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998
        }} onClick={() => setShowPremiumModal(false)}>
          <div style={{
            background: 'linear-gradient(145deg, #1a1a2e, #16213e)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 24, padding: 32, maxWidth: 340, width: '90%', textAlign: 'center'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>👑</div>
            <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 8 }}>FaceApp Pro</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, marginBottom: 24 }}>
              Bu özellik FaceApp Pro üyeliği gerektirir. Tüm filtreler ve premium araçlara erişin.
            </p>
            <div style={{
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              borderRadius: 14, padding: '14px 24px',
              color: '#fff', fontWeight: 700, fontSize: 16,
              cursor: 'pointer', marginBottom: 12
            }} onClick={() => { setShowPremiumModal(false); showNotif('Pro özellikleri demo modunda açık!'); }}>
              Pro\'yu Dene (Demo)
            </div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, cursor: 'pointer' }}
              onClick={() => setShowPremiumModal(false)}>
              Şimdi değil
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.06)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18
          }}>😎</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: -0.5 }}>FaceApp</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>AI Yüz Dönüşümü</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {uploadedImage && (
            <>
              <button
                onClick={() => setShowComparison(!showComparison)}
                style={{
                  background: showComparison ? 'rgba(102,126,234,0.3)' : 'rgba(255,255,255,0.07)',
                  border: showComparison ? '1px solid rgba(102,126,234,0.5)' : '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 10, padding: '8px 14px', color: showComparison ? '#a78bfa' : 'rgba(255,255,255,0.7)',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer'
                }}>
                Karşılaştır
              </button>
              <button
                onClick={handleDownload}
                style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  border: 'none', borderRadius: 10, padding: '8px 16px',
                  color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer'
                }}>
                İndir
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 70px)' }}>

        {/* Photo Area */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, position: 'relative', minHeight: 0 }}>

          {!uploadedImage ? (
            /* Upload Zone */
            <div
              style={{
                width: '100%', maxWidth: 420, aspectRatio: '1/1',
                border: '2px dashed rgba(102,126,234,0.4)',
                borderRadius: 24, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'all 0.2s',
                background: 'rgba(102,126,234,0.04)'
              }}
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              <div style={{
                width: 72, height: 72, borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(102,126,234,0.2), rgba(118,75,162,0.2))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 32, marginBottom: 16
              }}>📸</div>
              <div style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Fotoğraf Yükle</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, textAlign: 'center', maxWidth: 240 }}>
                Yüzünüzü dönüştürmek için bir fotoğraf seçin ya da buraya sürükleyin
              </div>
              <div style={{
                marginTop: 20,
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                borderRadius: 12, padding: '10px 24px',
                color: '#fff', fontWeight: 700, fontSize: 14
              }}>
                Fotoğraf Seç
              </div>
              <div style={{ marginTop: 12, color: 'rgba(255,255,255,0.2)', fontSize: 11 }}>
                JPG, PNG, WEBP · Maks 20MB
              </div>
            </div>
          ) : showComparison ? (
            /* Before/After Comparison */
            <div
              ref={comparisonRef}
              style={{
                position: 'relative', width: '100%', maxWidth: 420,
                aspectRatio: '1/1', borderRadius: 20, overflow: 'hidden',
                cursor: 'col-resize', userSelect: 'none'
              }}
              onMouseMove={(e) => isDragging && handleComparisonDrag(e)}
              onMouseDown={() => setIsDragging(true)}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              onTouchMove={handleComparisonDrag}
            >
              {/* After (filtered) - full width */}
              <img src={uploadedImage} alt="after"
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  filter: appliedFilter.cssFilter !== 'none' ? appliedFilter.cssFilter : undefined
                }} />
              {/* Before (original) - clipped */}
              <div style={{
                position: 'absolute', top: 0, left: 0,
                width: `${comparisonPos}%`, height: '100%', overflow: 'hidden'
              }}>
                <img src={uploadedImage} alt="before"
                  style={{ width: `${100 / (comparisonPos / 100)}%`, maxWidth: 'none', height: '100%', objectFit: 'cover' }} />
              </div>
              {/* Divider */}
              <div style={{
                position: 'absolute', top: 0, left: `${comparisonPos}%`,
                transform: 'translateX(-50%)', height: '100%', width: 2,
                background: '#fff', pointerEvents: 'none'
              }}>
                <div style={{
                  position: 'absolute', top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 36, height: 36, borderRadius: '50%',
                  background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.4)'
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.5">
                    <path d="M9 18l-6-6 6-6M15 6l6 6-6 6" />
                  </svg>
                </div>
              </div>
              {/* Labels */}
              <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: '4px 10px', color: '#fff', fontSize: 11, fontWeight: 600 }}>ÖNCESİ</div>
              <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(102,126,234,0.7)', borderRadius: 8, padding: '4px 10px', color: '#fff', fontSize: 11, fontWeight: 600 }}>SONRASI</div>
            </div>
          ) : (
            /* Photo Preview */
            <div style={{ position: 'relative', width: '100%', maxWidth: 420, aspectRatio: '1/1' }}>
              <img
                src={uploadedImage}
                alt="face"
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  borderRadius: 20,
                  filter: currentFilterStyle !== 'none' ? currentFilterStyle : undefined,
                  transition: 'filter 0.3s ease'
                }}
              />

              {/* Processing Overlay */}
              {isProcessing && (
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 20,
                  background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                }}>
                  <div style={{ marginBottom: 16, fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
                    AI İşleniyor...
                  </div>
                  <div style={{ width: '70%', height: 4, background: 'rgba(255,255,255,0.15)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(processProgress, 100)}%`,
                      background: 'linear-gradient(90deg, #667eea, #764ba2)',
                      borderRadius: 2, transition: 'width 0.1s'
                    }} />
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                    {Math.min(Math.round(processProgress), 100)}%
                  </div>
                  {/* Scanning animation */}
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                    background: 'linear-gradient(90deg, transparent, rgba(102,126,234,0.8), transparent)',
                    animation: 'scan 1.5s linear infinite'
                  }} />
                </div>
              )}

              {/* Filter label */}
              {!isProcessing && appliedFilter.id !== 'original' && (
                <div style={{
                  position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
                  background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)',
                  borderRadius: 20, padding: '6px 14px',
                  color: '#fff', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap'
                }}>
                  {appliedFilter.emoji} {appliedFilter.name}
                </div>
              )}

              {/* Change photo button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'absolute', top: 12, right: 12,
                  background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10,
                  padding: '6px 12px', color: '#fff', fontSize: 12,
                  cursor: 'pointer', fontWeight: 600
                }}>
                Değiştir
              </button>
            </div>
          )}

          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }} />
        </div>

        {/* Filter Panel */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderTop: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0
        }}>
          {/* Category Tabs */}
          <div
            ref={categoryScrollRef}
            style={{
              display: 'flex', gap: 6, padding: '12px 16px',
              overflowX: 'auto', scrollbarWidth: 'none'
            }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  flexShrink: 0,
                  padding: '6px 14px', borderRadius: 20,
                  background: activeCategory === cat.id
                    ? 'linear-gradient(135deg, #667eea, #764ba2)'
                    : 'rgba(255,255,255,0.07)',
                  border: activeCategory === cat.id
                    ? 'none'
                    : '1px solid rgba(255,255,255,0.08)',
                  color: activeCategory === cat.id ? '#fff' : 'rgba(255,255,255,0.55)',
                  fontSize: 12, fontWeight: activeCategory === cat.id ? 700 : 500,
                  cursor: 'pointer', transition: 'all 0.2s',
                  whiteSpace: 'nowrap'
                }}>
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          {/* Filter Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))',
            gap: 8, padding: '0 12px 16px', maxHeight: 200, overflowY: 'auto',
            scrollbarWidth: 'none'
          }}>
            {filteredList.map(filter => {
              const isSelected = selectedFilter.id === filter.id;
              const isApplied = appliedFilter.id === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => handleFilterSelect(filter)}
                  onMouseEnter={() => uploadedImage && setPreviewFilter(filter)}
                  onMouseLeave={() => setPreviewFilter(null)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    gap: 6, padding: '8px 4px', borderRadius: 14,
                    background: isSelected || isApplied
                      ? 'rgba(102,126,234,0.15)'
                      : 'rgba(255,255,255,0.04)',
                    border: isApplied
                      ? '1.5px solid rgba(102,126,234,0.7)'
                      : isSelected
                        ? '1px solid rgba(102,126,234,0.4)'
                        : '1px solid rgba(255,255,255,0.06)',
                    cursor: 'pointer', transition: 'all 0.15s',
                    position: 'relative'
                  }}>
                  {/* Filter thumbnail */}
                  <div style={{
                    width: 48, height: 48, borderRadius: 10, overflow: 'hidden',
                    background: 'rgba(255,255,255,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {uploadedImage ? (
                      <img
                        src={uploadedImage} alt={filter.name}
                        style={{
                          width: '100%', height: '100%', objectFit: 'cover',
                          filter: filter.cssFilter !== 'none' ? filter.cssFilter : undefined
                        }}
                      />
                    ) : (
                      <span style={{ fontSize: 22 }}>{filter.emoji}</span>
                    )}
                    {filter.premium && (
                      <div style={{
                        position: 'absolute', top: 4, right: 4,
                        background: 'linear-gradient(135deg, #f6d365, #fda085)',
                        borderRadius: 6, padding: '1px 5px',
                        fontSize: 8, fontWeight: 800, color: '#fff'
                      }}>PRO</div>
                    )}
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 600,
                    color: isApplied ? '#a78bfa' : 'rgba(255,255,255,0.6)',
                    textAlign: 'center', lineHeight: 1.2, maxWidth: 60,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                  }}>
                    {filter.name}
                  </span>
                  {isApplied && filter.id !== 'original' && (
                    <div style={{
                      position: 'absolute', top: 4, left: 4, width: 8, height: 8,
                      borderRadius: '50%', background: '#667eea'
                    }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Action Bar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 16px 16px',
            borderTop: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {/* Camera */}
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: 18
                }}>
                📷
              </button>
              {/* Reset */}
              {uploadedImage && appliedFilter.id !== 'original' && (
                <button
                  onClick={() => { setSelectedFilter(FILTERS[0]); setAppliedFilter(FILTERS[0]); }}
                  style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', fontSize: 18
                  }}>
                  ↩️
                </button>
              )}
            </div>

            {uploadedImage ? (
              <button
                onClick={handleDownload}
                style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  border: 'none', borderRadius: 14,
                  padding: '12px 28px', color: '#fff',
                  fontSize: 15, fontWeight: 700, cursor: 'pointer',
                  letterSpacing: 0.3
                }}>
                💾 Kaydet
              </button>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  border: 'none', borderRadius: 14,
                  padding: '12px 24px', color: '#fff',
                  fontSize: 14, fontWeight: 700, cursor: 'pointer'
                }}>
                + Fotoğraf Ekle
              </button>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              {/* Share */}
              <button
                onClick={() => showNotif('Paylaşım özelliği yakında!')}
                style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: 18
                }}>
                📤
              </button>
              {/* Pro badge */}
              <button
                onClick={() => setShowPremiumModal(true)}
                style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: 'linear-gradient(135deg, rgba(246,211,101,0.15), rgba(253,160,133,0.15))',
                  border: '1px solid rgba(246,211,101,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: 16
                }}>
                👑
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(100vh); }
        }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default FaceAppModule;
