import type { ThemeId } from '../types/portfolio';

export interface ThemeDefinition {
  id: ThemeId;
  code: string;
  label: string;
  subtitle: string;
  background: string;
  surface: string;
  text: string;
  accent: string;
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'night',
    code: '01',
    label: 'NIGHT',
    subtitle: 'Deep Desert Amber',
    background: '#14100C',
    surface: '#1F1812',
    text: '#EFE6D8',
    accent: '#E0983F',
  },
  {
    id: 'dune',
    code: '02',
    label: 'DUNE',
    subtitle: 'Sunlit Parchment Ink',
    background: '#F3EBDD',
    surface: '#FBF6EC',
    text: '#2A1D12',
    accent: '#B5651D',
  },
  {
    id: 'basalt',
    code: '03',
    label: 'BASALT',
    subtitle: 'Graphite Industrial Haze',
    background: '#3B3D3F',
    surface: '#47494B',
    text: '#ECEBE7',
    accent: '#E7C58F',
  },
];

export const DEFAULT_THEME: ThemeId = 'night';
export const THEME_STORAGE_KEY = 'bismoy_hud_theme';
