export const APP = {
  name: 'SIGNAL',
  tagline: 'Make your presence felt.',
  developer: 'HIMARK',
  storagePrefix: 'signal.v1',
  defaultTimeZone: 'Africa/Johannesburg',
  defaultLocale: 'en-ZA',
  pageSize: 8,
} as const;

export const BRAND_ASSETS = {
  wordmarkBlack: '/brand/signal-wordmark-black.png',
  wordmarkWhite: '/brand/signal-wordmark-white.png',
  iconBlack: '/brand/signal-icon-black.png',
  iconWhite: '/brand/signal-icon-white.png',
} as const;

export const LANGUAGES = [
  { value: 'en-ZA', label: 'English (South Africa)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'af-ZA', label: 'Afrikaans' },
] as const;

export const TIME_ZONES = [
  { value: 'Africa/Johannesburg', label: '(UTC+02:00) Johannesburg' },
  { value: 'Europe/London', label: '(UTC+00:00) London' },
  { value: 'America/New_York', label: '(UTC−05:00) New York' },
  { value: 'Australia/Perth', label: '(UTC+08:00) Perth' },
] as const;
