import React, { useEffect, useRef, useState } from 'react';
import { Check, Globe, X } from 'lucide-react';
import { LANGUAGE_OPTIONS, useLanguage } from '../../i18n/LanguageContext';

interface LanguageSelectorProps {
  /** Visual variant to adapt cleanly on dark HDFC header or light surfaces */
  variant?: 'onDark' | 'onLight' | 'onGlass';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'onDark',
  className = '',
}) => {
  const { language, languageMeta, t, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const buttonClasses =
    variant === 'onLight'
      ? 'h-9 w-9 rounded-full text-[#0F172A] hover:bg-slate-100 focus-visible:outline-[#1659D6]'
      : variant === 'onGlass'
        ? 'h-9 w-9 rounded-full bg-white/12 text-white hover:bg-white/22 focus-visible:outline-white'
        : 'h-9 w-9 rounded-full text-white hover:bg-white/12 focus-visible:outline-white';

  return (
    <div ref={containerRef} className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`${t.header.selectLanguageAria} (${languageMeta.nativeLabel})`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClasses}`}
        title={languageMeta.nativeLabel}
      >
        <Globe className="h-[19px] w-[19px]" strokeWidth={1.9} aria-hidden="true" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[105] bg-slate-950/25"
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
          />
          <div
            role="listbox"
            aria-label={t.header.languageMenuTitle}
            className="fixed right-3 top-14 z-[110] w-[240px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xl sm:absolute sm:right-0 sm:top-full sm:mt-2"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Globe
                  className="h-4 w-4 text-[#004C8F]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span className="text-[12.5px] font-bold text-[#0F172A]">
                  {t.header.languageMenuTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.header.closeLanguageMenu}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#475569] transition-colors hover:bg-slate-200/70 focus-visible:outline-2 focus-visible:outline-[#1659D6]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[340px] overflow-y-auto py-1.5">
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = option.code === language;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setLanguage(option.code);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1659D6] ${
                      isSelected
                        ? 'bg-[#EEF5FF] text-[#004C8F]'
                        : 'text-[#0F172A] hover:bg-slate-50'
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[14px] leading-snug ${
                          isSelected ? 'font-bold text-[#004C8F]' : 'font-semibold'
                        }`}
                      >
                        {option.nativeLabel}
                      </span>
                      {option.code !== 'en' && (
                        <span className="block text-[11px] font-medium text-[#64748B]">
                          {option.englishName}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#004C8F] text-white"
                        aria-label={t.header.selectedBadge}
                      >
                        <Check className="h-3 w-3" strokeWidth={2.6} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
