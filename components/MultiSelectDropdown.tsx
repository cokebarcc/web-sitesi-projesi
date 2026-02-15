import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';

export interface DropdownOption {
  value: string | number;
  label: string;
}

interface MultiSelectDropdownProps {
  label: string;
  options: DropdownOption[];
  selectedValues: (string | number)[];
  onChange: (values: (string | number)[]) => void;
  placeholder?: string;
  disabled?: boolean;
  maxDisplayItems?: number;
  showSearch?: boolean;
  emptyMessage?: string;
  compact?: boolean;
  singleSelect?: boolean; // Tek seçim modu
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  label,
  options,
  selectedValues,
  onChange,
  placeholder = 'Seçiniz...',
  disabled = false,
  maxDisplayItems = 2,
  showSearch = true,
  emptyMessage = 'Seçenek bulunamadı',
  compact = false,
  singleSelect = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; width: number; openUpward: boolean }>({ top: 0, left: 0, width: 0, openUpward: false });
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filtrelenmiş seçenekler
  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Dropdown pozisyonunu hesapla (aşağıda yer yoksa yukarı aç)
  const updateDropdownPosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropdownMaxHeight = 320;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const openUpward = spaceBelow < dropdownMaxHeight && spaceAbove > spaceBelow;

      setDropdownPos({
        top: openUpward ? 0 : rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 200),
        openUpward
      });
    }
  }, []);

  // Açıldığında pozisyon hesapla
  useEffect(() => {
    if (isOpen) {
      updateDropdownPosition();
    }
  }, [isOpen, updateDropdownPosition]);

  // Scroll/resize'da pozisyon güncelle
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => updateDropdownPosition();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, updateDropdownPosition]);

  // Dışarı tıklandığında kapat
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current && !containerRef.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
        setSearchTerm('');
        setFocusedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Açıldığında arama kutusuna fokusla
  useEffect(() => {
    if (isOpen && showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, showSearch]);

  // Seçim toggle
  const toggleOption = useCallback((value: string | number) => {
    if (singleSelect) {
      // Tek seçim modunda: seçili olanı tekrar tıklarsa temizle, değilse yeni değeri seç
      if (selectedValues.includes(value)) {
        onChange([]);
      } else {
        onChange([value]);
      }
      setIsOpen(false); // Tek seçimde otomatik kapat
      setSearchTerm('');
      setFocusedIndex(-1);
    } else {
      // Çoklu seçim modu
      if (selectedValues.includes(value)) {
        onChange(selectedValues.filter(v => v !== value));
      } else {
        onChange([...selectedValues, value]);
      }
    }
  }, [selectedValues, onChange, singleSelect]);

  // Tümünü seç / kaldır
  const selectAll = () => {
    const allValues = filteredOptions.map(o => o.value);
    onChange(allValues);
  };

  const clearAll = () => {
    onChange([]);
  };

  // Klavye navigasyonu
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
          toggleOption(filteredOptions[focusedIndex].value);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchTerm('');
        setFocusedIndex(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setFocusedIndex(prev =>
            prev < filteredOptions.length - 1 ? prev + 1 : 0
          );
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (isOpen) {
          setFocusedIndex(prev =>
            prev > 0 ? prev - 1 : filteredOptions.length - 1
          );
        }
        break;
      case ' ':
        if (!isOpen) {
          e.preventDefault();
          setIsOpen(true);
        } else if (focusedIndex >= 0 && focusedIndex < filteredOptions.length && !showSearch) {
          e.preventDefault();
          toggleOption(filteredOptions[focusedIndex].value);
        }
        break;
    }
  };

  // Fokus edilen öğeyi görünür yap
  useEffect(() => {
    if (focusedIndex >= 0 && listRef.current) {
      const focusedElement = listRef.current.children[focusedIndex] as HTMLElement;
      if (focusedElement) {
        focusedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [focusedIndex]);

  // Seçili değerlerin görüntülenmesi
  const renderSelectedDisplay = () => {
    if (selectedValues.length === 0) {
      return <span className="text-[var(--text-placeholder)]">{placeholder}</span>;
    }

    const selectedOptions = options.filter(o => selectedValues.includes(o.value));

    // Tek seçim modunda sadece metin göster
    if (singleSelect) {
      return (
        <span className="text-[var(--text-1)] truncate">
          {selectedOptions[0]?.label || placeholder}
        </span>
      );
    }

    // Çoklu seçim modunda badge'ler göster
    const displayedOptions = selectedOptions.slice(0, maxDisplayItems);
    const remainingCount = selectedOptions.length - maxDisplayItems;

    return (
      <div className="flex flex-wrap gap-1 items-center">
        {displayedOptions.map(opt => (
          <span
            key={opt.value}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border multiselect-tag"
          >
            {opt.label}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleOption(opt.value);
              }}
              className="hover:opacity-70 focus:outline-none"
              aria-label="Kaldır"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
        {remainingCount > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 bg-[var(--surface-3)] text-[var(--text-2)] rounded text-xs font-medium border border-[var(--border-1)]">
            +{remainingCount}
          </span>
        )}
      </div>
    );
  };

  // Portal ile render edilen dropdown menü
  const renderDropdown = () => {
    if (!isOpen) return null;

    const posStyle: React.CSSProperties = dropdownPos.openUpward
      ? {
          background: 'var(--bg-app)',
          bottom: window.innerHeight - (triggerRef.current?.getBoundingClientRect().top ?? 0) + 4,
          left: dropdownPos.left,
          minWidth: dropdownPos.width,
        }
      : {
          background: 'var(--bg-app)',
          top: dropdownPos.top,
          left: dropdownPos.left,
          minWidth: dropdownPos.width,
        };

    const dropdown = (
      <div
        ref={dropdownRef}
        className="fixed z-[9999] min-w-[200px] w-max max-w-[480px] border border-[var(--glass-border-light)] rounded-xl shadow-2xl overflow-hidden"
        style={posStyle}
        role="listbox"
        aria-multiselectable="true"
      >
        {/* Search Input */}
        {showSearch && options.length > 5 && (
          <div className="p-2" style={{ borderBottom: '1px solid var(--border-2)', background: 'var(--bg-app)' }}>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setFocusedIndex(-1);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ara..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg text-[var(--text-1)] placeholder-[var(--text-placeholder)] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)' }}
              />
            </div>
          </div>
        )}

        {/* Select All / Clear All - Sadece çoklu seçimde göster */}
        {!singleSelect && filteredOptions.length > 0 && (
          <div className="flex items-center justify-between px-3 py-2" style={{ borderBottom: '1px solid var(--border-2)', background: 'var(--surface-2)' }}>
            <button
              type="button"
              onClick={selectAll}
              className="text-xs font-medium multiselect-select-all"
            >
              Tümünü Seç
            </button>
            {selectedValues.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-2)] font-medium"
              >
                Temizle
              </button>
            )}
          </div>
        )}

        {/* Options List */}
        <div
          ref={listRef}
          className="max-h-[240px] overflow-y-auto"
          style={{ background: 'var(--bg-app)' }}
        >
          {filteredOptions.length === 0 ? (
            <div className="px-3 py-4 text-sm text-[var(--text-muted)] text-center" style={{ background: 'var(--bg-app)' }}>
              {emptyMessage}
            </div>
          ) : (
            filteredOptions.map((option, index) => {
              const isSelected = selectedValues.includes(option.value);
              const isFocused = focusedIndex === index;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => toggleOption(option.value)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors
                    ${isSelected ? 'multiselect-selected-text' : 'text-[var(--text-2)]'}
                  `}
                  style={{
                    background: isSelected
                      ? 'var(--multiselect-selected-bg, rgba(16, 185, 129, 0.2))'
                      : isFocused
                        ? 'var(--surface-hover)'
                        : 'var(--bg-app)'
                  }}
                  onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = 'var(--surface-hover)'; }}
                  onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = isFocused ? 'var(--surface-hover)' : 'var(--bg-app)'; }}
                  role="option"
                  aria-selected={isSelected}
                >
                  <div className={`
                    w-4 h-4 ${singleSelect ? 'rounded-full' : 'rounded'} border flex items-center justify-center flex-shrink-0 transition-colors
                    ${isSelected
                      ? 'bg-emerald-500 border-emerald-500'
                      : 'border-[var(--border-2)]'
                    }
                  `}>
                    {isSelected && (
                      singleSelect ? (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      ) : (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )
                    )}
                  </div>
                  <span className="whitespace-nowrap font-medium">{option.label}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    );

    return ReactDOM.createPortal(dropdown, document.body);
  };

  return (
    <div className={`flex flex-col ${compact ? 'gap-1' : 'gap-1.5'}`} ref={containerRef}>
      <label className={`${compact ? 'text-xs' : 'text-sm'} font-medium text-[var(--text-3)]`}>{label}</label>
      <div className="relative">
        {/* Trigger Button */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className={`
            w-full ${compact ? 'min-w-[140px] px-3 py-2 rounded-lg h-[38px]' : 'min-w-[180px] px-3 py-2.5 rounded-xl'} text-left border transition-all
            flex items-center justify-between gap-2
            ${disabled
              ? 'bg-[var(--surface-2)] border-[var(--border-1)] cursor-not-allowed opacity-60'
              : isOpen
                ? 'bg-[var(--input-bg)] border-blue-500/50 ring-2 ring-blue-500/20'
                : 'bg-[var(--input-bg)] border-[var(--input-border)] hover:border-[var(--input-border-hover)]'
            }
          `}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <div className="flex-1 min-w-0 truncate text-sm text-[var(--text-1)]">
            {renderSelectedDisplay()}
          </div>
          <svg
            className={`w-4 h-4 text-[var(--text-muted)] transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown Menu - Portal ile body'ye render */}
        {renderDropdown()}
      </div>
    </div>
  );
};

export default MultiSelectDropdown;
