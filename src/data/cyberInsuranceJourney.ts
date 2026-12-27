import { BIZVIEW_BASELINE } from './baseline';
import { CYBER_INSURANCE_RECOMMENDATION } from './recommendations';

export type CyberJourneyStepNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type CyberJourneyOrigin =
  | 'grow_business'
  | 'ask_vyapar'
  | 'recommendation';

export interface CyberJourneyStepMeta {
  step: CyberJourneyStepNumber;
  shortLabel: string;
  heading: string;
}

export const CYBER_JOURNEY_STEPS: readonly CyberJourneyStepMeta[] = [
  { step: 1, shortLabel: 'Overview', heading: 'Cover overview' },
  { step: 2, shortLabel: 'Business', heading: 'Business details' },
  { step: 3, shortLabel: 'Cover info', heading: 'Cover information' },
  { step: 4, shortLabel: 'Review', heading: 'Review application' },
  { step: 5, shortLabel: 'Handoff', heading: 'Partner handoff' },
  { step: 6, shortLabel: 'Status', heading: 'Journey status' },
] as const;

export const TOTAL_CYBER_JOURNEY_STEPS = CYBER_JOURNEY_STEPS.length;

export const HDFC_ERGO_CYBER_SACHET_URL =
  'https://www.hdfcergo.com/cyber-sachet-insurance';

export interface CyberBusinessDetailsDraft {
  businessName: string;
  businessCategory: string;
  contactName: string;
  contactMobile: string;
  city: string;
  pinCode: string;
}

export const INITIAL_CYBER_BUSINESS_DETAILS = {
  businessName: BIZVIEW_BASELINE.merchantName,
  businessCategory: 'Pharmacy retail',
  registeredLocations: '48',
  contactName: 'Hi Sharma',
  contactMobile: '9999999999',
  city: 'Indore',
  pinCode: '452010',
} as const;

export function createDefaultBusinessDraft(): CyberBusinessDetailsDraft {
  return {
    businessName: INITIAL_CYBER_BUSINESS_DETAILS.businessName,
    businessCategory: INITIAL_CYBER_BUSINESS_DETAILS.businessCategory,
    contactName: INITIAL_CYBER_BUSINESS_DETAILS.contactName,
    contactMobile: INITIAL_CYBER_BUSINESS_DETAILS.contactMobile,
    city: INITIAL_CYBER_BUSINESS_DETAILS.city,
    pinCode: INITIAL_CYBER_BUSINESS_DETAILS.pinCode,
  };
}

export const BUSINESS_CATEGORY_OPTIONS = [
  'Pharmacy retail',
  'Retail store / Kirana',
  'Medical / Healthcare',
  'Electronics / Hardware',
  'Food & Beverage',
  'Other retail business',
] as const;

export const SUPPORTED_CYBER_PRODUCT_INFO = {
  title: CYBER_INSURANCE_RECOMMENDATION.title,
  observedDescription: CYBER_INSURANCE_RECOMMENDATION.observedDescription,
  productType: 'Optional business-protection product',
  listingLocation: CYBER_INSURANCE_RECOMMENDATION.sectionLabel,
  officialSourceUrl: HDFC_ERGO_CYBER_SACHET_URL,
  officialSourceLabel: 'HDFC ERGO Cyber Sachet product information',
} as const;

/**
 * Publicly described Cyber Sachet protection areas (reference: hdfcergo.com/cyber-sachet-insurance).
 * Scoped carefully so public product facts are never presented as a confirmed merchant-specific
 * quote, plan assignment, or entitlement inside SmartHub Vyapar.
 */
export const COVER_PROTECTION_AREAS: readonly {
  title: string;
  description: string;
}[] = [
  {
    title: 'Unauthorised digital transactions',
    description:
      'Helps protect against losses from unauthorised online or digital fund transfers.',
  },
  {
    title: 'Misuse of personal information',
    description:
      'Addresses identity theft and misuse of personal or account information.',
  },
  {
    title: 'Malware-related data restoration',
    description:
      'Covers data restoration, malware decontamination, and hardware replacement resulting from malware.',
  },
  {
    title: 'Online shopping & sales risks',
    description:
      'Extends protection toward documented risks linked to online purchases and digital sales across multiple devices.',
  },
] as const;

export const PUBLIC_PLAN_HIGHLIGHTS: readonly {
  label: string;
  value: string;
}[] = [
  { label: 'Starting price', value: 'Plans starting at ₹2/day' },
  { label: 'Published sum insured', value: '₹10,000 to ₹5 crore' },
  { label: 'Policy period', value: '1 year' },
  { label: 'Deductibles', value: 'Zero deductibles (as published)' },
] as const;

export const PARTNER_HANDOFF_DISCLOSURE =
  'This is a preview of the next step. No insurance application or payment has been submitted.';

export const SIMULATED_HANDOFF_STEPS: readonly string[] = [
  'You would continue on the insurer partner journey to view the exact plan mapped to your business.',
  'You would verify policy wording, sum insured, exclusions, and final premium before deciding.',
  'Any payment authorisation and policy issuance would occur only after separate confirmation with the insurer.',
] as const;

export const NEXT_STEPS_IN_LIVE_JOURNEY: readonly string[] = [
  'Review the final insurer policy wording, exact coverage limits, exclusions, and claim procedure.',
  'Confirm plan selection and complete payment directly through the authorised partner flow.',
  'Receive policy documents once the insurer confirms issuance.',
] as const;

export function getOriginLabel(origin: CyberJourneyOrigin): string {
  switch (origin) {
    case 'ask_vyapar':
      return 'From Ask Vyapar';
    case 'recommendation':
      return 'From recommendation';
    case 'grow_business':
    default:
      return 'From Grow your business';
  }
}

export interface BusinessDetailsErrors {
  businessName?: string;
  contactName?: string;
  contactMobile?: string;
  city?: string;
  pinCode?: string;
}

export function validateBusinessDetails(
  draft: CyberBusinessDetailsDraft
): BusinessDetailsErrors {
  const errors: BusinessDetailsErrors = {};

  if (!draft.businessName.trim()) {
    errors.businessName = 'Enter your business name.';
  }

  if (!draft.contactName.trim()) {
    errors.contactName = 'Enter a contact person name.';
  }

  const digits = draft.contactMobile.replace(/\D/g, '');
  if (digits.length !== 10) {
    errors.contactMobile = 'Enter a valid 10-digit mobile number.';
  }

  if (!draft.city.trim()) {
    errors.city = 'Enter your city.';
  }

  const pinDigits = draft.pinCode.replace(/\D/g, '');
  if (pinDigits.length !== 6) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  return errors;
}
