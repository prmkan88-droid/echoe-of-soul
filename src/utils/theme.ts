/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ThemeId = 'cyberpunk' | 'minimalist' | 'luxury' | 'emerald' | 'sunset';

export interface UITheme {
  id: ThemeId;
  name: string;
  russianName: string;
  subtitle: string;
  description: string;
  badge: string;
  colors: {
    bgPrimary: string;
    bgSecondary: string;
    bgCard: string;
    bgCardHover: string;
    bgElevated: string;
    accentPrimary: string;
    accentSecondary: string;
    accentGlow: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    borderColor: string;
    borderFocus: string;
    navBg: string;
    accentGradient: string;
  };
  previewSwatches: string[];
}

export const UI_THEMES: UITheme[] = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    russianName: 'Киберпанк Неон',
    subtitle: 'Электрический пурпур & неон',
    description: 'Атмосфера ночного Инфинити-Сити: электрический пурпур, неоновый циановый свет и глубокий космический вакуум.',
    badge: 'По умолчанию',
    colors: {
      bgPrimary: '#05010c',
      bgSecondary: '#0d041e',
      bgCard: 'rgba(20, 8, 45, 0.85)',
      bgCardHover: 'rgba(32, 14, 68, 0.95)',
      bgElevated: '#160835',
      accentPrimary: '#f472d0',
      accentSecondary: '#06b6d4',
      accentGlow: 'rgba(244, 114, 208, 0.35)',
      textPrimary: '#fbf7ff',
      textSecondary: '#d8b4fe',
      textMuted: '#9373b5',
      borderColor: 'rgba(168, 85, 247, 0.25)',
      borderFocus: 'rgba(244, 114, 208, 0.65)',
      navBg: 'rgba(12, 4, 29, 0.96)',
      accentGradient: 'linear-gradient(135deg, #f472d0 0%, #a855f7 50%, #06b6d4 100%)',
    },
    previewSwatches: ['#05010c', '#0d041e', '#f472d0', '#06b6d4', '#d8b4fe'],
  },
  {
    id: 'minimalist',
    name: 'Minimalist Soft',
    russianName: 'Мягкий Минимализм',
    subtitle: 'Сдержанный сланцевый & индиго',
    description: 'Инженерный фокус без визуального шума: глубокие графитовые оттенки, мягкий индиго и кристальная типографика.',
    badge: 'Фокус & Работа',
    colors: {
      bgPrimary: '#0f1117',
      bgSecondary: '#161922',
      bgCard: 'rgba(26, 31, 44, 0.85)',
      bgCardHover: 'rgba(35, 42, 59, 0.95)',
      bgElevated: '#1e2433',
      accentPrimary: '#6366f1',
      accentSecondary: '#38bdf8',
      accentGlow: 'rgba(99, 102, 241, 0.3)',
      textPrimary: '#f8fafc',
      textSecondary: '#cbd5e1',
      textMuted: '#64748b',
      borderColor: 'rgba(148, 163, 184, 0.2)',
      borderFocus: 'rgba(99, 102, 241, 0.6)',
      navBg: 'rgba(22, 25, 34, 0.96)',
      accentGradient: 'linear-gradient(135deg, #6366f1 0%, #818cf8 50%, #38bdf8 100%)',
    },
    previewSwatches: ['#0f1117', '#161922', '#6366f1', '#38bdf8', '#cbd5e1'],
  },
  {
    id: 'luxury',
    name: 'Luxury Dark',
    russianName: 'Премиальный Люкс',
    subtitle: 'Обсидиан & полированное золото',
    description: 'Элитный приватный клуб: бархатный обсидиановый фон, акценты теплого шампанского и благородный золотой блеск.',
    badge: 'VIP Премиум',
    colors: {
      bgPrimary: '#090807',
      bgSecondary: '#14110d',
      bgCard: 'rgba(28, 24, 18, 0.88)',
      bgCardHover: 'rgba(42, 36, 27, 0.96)',
      bgElevated: '#241f17',
      accentPrimary: '#e5b869',
      accentSecondary: '#d97706',
      accentGlow: 'rgba(229, 184, 105, 0.35)',
      textPrimary: '#fffdfa',
      textSecondary: '#e2d7c5',
      textMuted: '#948975',
      borderColor: 'rgba(229, 184, 105, 0.28)',
      borderFocus: 'rgba(229, 184, 105, 0.75)',
      navBg: 'rgba(19, 17, 13, 0.97)',
      accentGradient: 'linear-gradient(135deg, #e5b869 0%, #f59e0b 50%, #b45309 100%)',
    },
    previewSwatches: ['#090807', '#14110d', '#e5b869', '#d97706', '#e2d7c5'],
  },
  {
    id: 'emerald',
    name: 'Emerald Matrix',
    russianName: 'Изумрудная Матрица',
    subtitle: 'Кибернефрит & зеленый код',
    description: 'Тактический кибер-терминал: глубокий ночной изумруд, неоновые линии данных и светящийся терминальный нефрит.',
    badge: 'Тактический',
    colors: {
      bgPrimary: '#020e08',
      bgSecondary: '#051a10',
      bgCard: 'rgba(8, 36, 22, 0.88)',
      bgCardHover: 'rgba(12, 54, 33, 0.96)',
      bgElevated: '#0d3822',
      accentPrimary: '#10b981',
      accentSecondary: '#06d6a0',
      accentGlow: 'rgba(16, 185, 129, 0.38)',
      textPrimary: '#f0fdf4',
      textSecondary: '#a7f3d0',
      textMuted: '#34d399',
      borderColor: 'rgba(16, 185, 129, 0.28)',
      borderFocus: 'rgba(16, 185, 129, 0.7)',
      navBg: 'rgba(5, 26, 16, 0.97)',
      accentGradient: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
    },
    previewSwatches: ['#020e08', '#051a10', '#10b981', '#06d6a0', '#a7f3d0'],
  },
  {
    id: 'sunset',
    name: 'Sunset Twilight',
    russianName: 'Закатные Сумерки',
    subtitle: 'Коралловый закат & фиолет',
    description: 'Уютный вечер на берегу Инфинити-Бэй: теплый коралловый свет, сумеречный фиолет и согревающие полутона.',
    badge: 'Уют & Эмпатия',
    colors: {
      bgPrimary: '#0c0612',
      bgSecondary: '#170b22',
      bgCard: 'rgba(38, 16, 54, 0.85)',
      bgCardHover: 'rgba(55, 24, 78, 0.95)',
      bgElevated: '#29113d',
      accentPrimary: '#f97316',
      accentSecondary: '#ec4899',
      accentGlow: 'rgba(249, 115, 22, 0.38)',
      textPrimary: '#fff5f7',
      textSecondary: '#fbcfe8',
      textMuted: '#d977a6',
      borderColor: 'rgba(249, 115, 22, 0.28)',
      borderFocus: 'rgba(249, 115, 22, 0.7)',
      navBg: 'rgba(23, 11, 34, 0.97)',
      accentGradient: 'linear-gradient(135deg, #f97316 0%, #e11d48 50%, #9333ea 100%)',
    },
    previewSwatches: ['#0c0612', '#170b22', '#f97316', '#ec4899', '#fbcfe8'],
  },
];

export interface ICloudStorage {
  setItem: (key: string, value: string, callback?: (err: any, stored?: boolean) => void) => void;
  getItem: (key: string, callback?: (err: any, value: string | null) => void) => string | null;
}

export const cloudStorage: ICloudStorage = {
  setItem: (key: string, value: string, callback?: (err: any, stored?: boolean) => void) => {
    try {
      if (typeof window !== 'undefined') {
        // 1. Telegram WebApp CloudStorage support if in Telegram environment
        const tgCloud = (window as any).Telegram?.WebApp?.CloudStorage;
        if (tgCloud && typeof tgCloud.setItem === 'function') {
          tgCloud.setItem(key, value, callback);
        }

        // 2. Window-level cloudStorage support
        const winCloud = (window as any).cloudStorage;
        if (winCloud && winCloud !== cloudStorage && typeof winCloud.setItem === 'function') {
          winCloud.setItem(key, value, callback);
        }

        // 3. Persistent localStorage fallback
        localStorage.setItem(key, value);
      }
      if (callback) callback(null, true);
    } catch (err) {
      if (callback) callback(err, false);
    }
  },
  getItem: (key: string, callback?: (err: any, value: string | null) => void): string | null => {
    try {
      if (typeof window !== 'undefined') {
        const tgCloud = (window as any).Telegram?.WebApp?.CloudStorage;
        if (tgCloud && typeof tgCloud.getItem === 'function') {
          tgCloud.getItem(key, callback);
        }

        const winCloud = (window as any).cloudStorage;
        if (winCloud && winCloud !== cloudStorage && typeof winCloud.getItem === 'function') {
          const res = winCloud.getItem(key, callback);
          if (res) return res;
        }

        const val = localStorage.getItem(key);
        if (callback) callback(null, val);
        return val;
      }
    } catch (err) {
      if (callback) callback(err, null);
    }
    return null;
  }
};

// Expose cloudStorage globally if not already set
if (typeof window !== 'undefined' && !(window as any).cloudStorage) {
  (window as any).cloudStorage = cloudStorage;
}

export function applyTheme(themeId: string): UITheme {
  const selectedTheme = UI_THEMES.find((t) => t.id === themeId) || UI_THEMES[0];

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', selectedTheme.id);

    // Apply global CSS variables directly to the root element styles
    const c = selectedTheme.colors;
    root.style.setProperty('--bg-primary', c.bgPrimary);
    root.style.setProperty('--bg-secondary', c.bgSecondary);
    root.style.setProperty('--bg-card', c.bgCard);
    root.style.setProperty('--bg-card-hover', c.bgCardHover);
    root.style.setProperty('--bg-elevated', c.bgElevated);
    root.style.setProperty('--accent-primary', c.accentPrimary);
    root.style.setProperty('--accent-secondary', c.accentSecondary);
    root.style.setProperty('--accent-glow', c.accentGlow);
    root.style.setProperty('--text-primary', c.textPrimary);
    root.style.setProperty('--text-secondary', c.textSecondary);
    root.style.setProperty('--text-muted', c.textMuted);
    root.style.setProperty('--border-color', c.borderColor);
    root.style.setProperty('--border-focus', c.borderFocus);
    root.style.setProperty('--nav-bg', c.navBg);
    root.style.setProperty('--accent-gradient', c.accentGradient);
    root.style.setProperty('--theme-name', `"${selectedTheme.name}"`);

    // Store the selected theme ID in cloudStorage
    try {
      cloudStorage.setItem('theme', selectedTheme.id);
      cloudStorage.setItem('app_theme', selectedTheme.id);
    } catch (err) {
      console.warn('Error saving theme to cloudStorage:', err);
    }

    // Persist in localStorage for instant retrieval on next refresh
    try {
      localStorage.setItem('app_theme', selectedTheme.id);
      localStorage.setItem('theme', selectedTheme.id);
    } catch {
      // ignore
    }
  }

  return selectedTheme;
}

export function getCurrentThemeId(): ThemeId {
  if (typeof window !== 'undefined') {
    // Check cloudStorage first
    const fromCloud = (cloudStorage.getItem('theme') || cloudStorage.getItem('app_theme')) as ThemeId;
    if (fromCloud && UI_THEMES.some((t) => t.id === fromCloud)) {
      return fromCloud;
    }
    const saved = (localStorage.getItem('app_theme') || localStorage.getItem('theme')) as ThemeId;
    if (saved && UI_THEMES.some((t) => t.id === saved)) {
      return saved;
    }
  }
  return 'cyberpunk';
}
