import {
  DEFAULT_LANGUAGE,
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type LanguageOption,
  type TranslationBundle,
} from './types';
import { EN_TRANSLATIONS } from './translations/en';
import { BN_TRANSLATIONS } from './translations/bn';
import { GU_TRANSLATIONS } from './translations/gu';
import { HI_TRANSLATIONS } from './translations/hi';
import { KN_TRANSLATIONS } from './translations/kn';
import { ML_TRANSLATIONS } from './translations/ml';
import { MR_TRANSLATIONS } from './translations/mr';
import { PA_TRANSLATIONS } from './translations/pa';
import { TA_TRANSLATIONS } from './translations/ta';

import { EN_EXTENSION } from './extensions/en';
import { BN_EXTENSION } from './extensions/bn';
import { GU_EXTENSION } from './extensions/gu';
import { HI_EXTENSION } from './extensions/hi';
import { KN_EXTENSION } from './extensions/kn';
import { ML_EXTENSION } from './extensions/ml';
import { MR_EXTENSION } from './extensions/mr';
import { PA_EXTENSION } from './extensions/pa';
import { TA_EXTENSION } from './extensions/ta';
import type { TranslationExtension } from './extensionTypes';

export * from './types';
export type { TranslationExtension } from './extensionTypes';

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: EN_TRANSLATIONS,
  bn: BN_TRANSLATIONS,
  gu: GU_TRANSLATIONS,
  hi: HI_TRANSLATIONS,
  kn: KN_TRANSLATIONS,
  ml: ML_TRANSLATIONS,
  mr: MR_TRANSLATIONS,
  pa: PA_TRANSLATIONS,
  ta: TA_TRANSLATIONS,
};

export const TRANSLATION_EXTENSIONS: Record<LanguageCode, TranslationExtension> = {
  en: EN_EXTENSION,
  bn: BN_EXTENSION,
  gu: GU_EXTENSION,
  hi: HI_EXTENSION,
  kn: KN_EXTENSION,
  ml: ML_EXTENSION,
  mr: MR_EXTENSION,
  pa: PA_EXTENSION,
  ta: TA_EXTENSION,
};

export function isLanguageCode(value: unknown): value is LanguageCode {
  return (
    typeof value === 'string' &&
    LANGUAGE_OPTIONS.some((option) => option.code === value)
  );
}

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return (
    LANGUAGE_OPTIONS.find((option) => option.code === code) ??
    LANGUAGE_OPTIONS.find((option) => option.code === DEFAULT_LANGUAGE)!
  );
}

export function formatTemplate(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}
