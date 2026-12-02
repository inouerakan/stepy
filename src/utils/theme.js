export const PASTEL_THEMES = {
  butter: {
    id: 'butter',
    label: 'Butter',
    bg: 'bg-butter',
    hex: '#F6D96B',
    softBg: 'bg-[#FDF4CE]',
    text: 'text-ink',
    accent: '#E2BC34',
  },
  lavender: {
    id: 'lavender',
    label: 'Lavender',
    bg: 'bg-lavender',
    hex: '#B5ACF8',
    softBg: 'bg-[#ECE9FE]',
    text: 'text-ink',
    accent: '#8D80EC',
  },
  blossom: {
    id: 'blossom',
    label: 'Blossom',
    bg: 'bg-blossom',
    hex: '#F6BBE0',
    softBg: 'bg-[#FDEBF6]',
    text: 'text-ink',
    accent: '#E987C4',
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    bg: 'bg-sky',
    hex: '#A9CEFA',
    softBg: 'bg-[#E7F2FE]',
    text: 'text-ink',
    accent: '#6EAEF6',
  },
  sage: {
    id: 'sage',
    label: 'Sage',
    bg: 'bg-sage',
    hex: '#9FB472',
    softBg: 'bg-[#ECF2DF]',
    text: 'text-ink',
    accent: '#7D964B',
  },
  lime: {
    id: 'lime',
    label: 'Lime',
    bg: 'bg-lime',
    hex: '#B9F37E',
    softBg: 'bg-[#EEFDDE]',
    text: 'text-ink',
    accent: '#8BDB42',
  },
  peach: {
    id: 'peach',
    label: 'Peach',
    bg: 'bg-peach',
    hex: '#F6D3B8',
    softBg: 'bg-[#FDF0E6]',
    text: 'text-ink',
    accent: '#EC9E64',
  },
  mint: {
    id: 'mint',
    label: 'Mint',
    bg: 'bg-mint',
    hex: '#BCEBE4',
    softBg: 'bg-[#E9FAF7]',
    text: 'text-ink',
    accent: '#6FD1C3',
  },
};

export const PASTEL_LIST = Object.values(PASTEL_THEMES);

export function getTheme(colorId) {
  return PASTEL_THEMES[colorId] || PASTEL_THEMES.butter;
}

export const TEXT_COLOR_SWATCHES = [
  { label: 'Ink', value: '#111111' },
  { label: 'Slate', value: '#5C5B57' },
  { label: 'White', value: '#FFFFFF' },
  { label: 'Coral', value: '#E05232' },
  { label: 'Violet', value: '#6C5CE7' },
  { label: 'Ocean', value: '#2563EB' },
  { label: 'Forest', value: '#2E7D32' },
  { label: 'Berry', value: '#C2185B' },
];

export const HIGHLIGHT_SWATCHES = [
  { label: 'Butter', value: '#F6D96B' },
  { label: 'Lime', value: '#B9F37E' },
  { label: 'Blossom', value: '#F6BBE0' },
  { label: 'Sky', value: '#A9CEFA' },
  { label: 'Lavender', value: '#D7D2FC' },
  { label: 'Peach', value: '#F6D3B8' },
];

export const FOLDER_ICON_IDS = [
  'compass',
  'zap',
  'flower',
  'brain',
  'headphones',
  'flask',
  'globe',
  'code',
  'palette',
  'book',
];
