/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Palette, Check, Shield, User, Volume2, ArrowLeft, 
  Sparkles, RefreshCw, Smartphone, Award, Save, Edit3, 
  Layers, ChevronRight, Zap, Info, Cpu
} from 'lucide-react';
import { Profile } from '../types';
import { UI_THEMES, UITheme, ThemeId, applyTheme, getCurrentThemeId } from '../utils/theme';
import { toast } from 'sonner';

interface ProfileCabinetProps {
  profile: Profile | null;
  onProfileUpdate: (updated: Profile) => void;
  onBack: () => void;
  onNavigate: (tab: 'landing' | 'roster' | 'dialogues' | 'chat') => void;
}

export function ProfileCabinet({
  profile,
  onProfileUpdate,
  onBack,
  onNavigate,
}: ProfileCabinetProps) {
  // Theme state
  const [activeThemeId, setActiveThemeId] = useState<ThemeId>(() => {
    if (profile?.theme && UI_THEMES.some(t => t.id === profile.theme)) {
      return profile.theme as ThemeId;
    }
    return getCurrentThemeId();
  });

  // User details state
  const [username, setUsername] = useState(profile?.username || 'Кан');
  const [statusText, setStatusText] = useState(profile?.status_text || 'Синхронизирован с Инфинити-Сити');
  const [ttsEnabled, setTtsEnabled] = useState(profile?.tts_enabled ?? true);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showCssVariables, setShowCssVariables] = useState(true);

  // Sync state when profile prop changes
  useEffect(() => {
    if (profile) {
      if (profile.username) setUsername(profile.username);
      if (profile.status_text) setStatusText(profile.status_text);
      if (profile.tts_enabled !== undefined) setTtsEnabled(profile.tts_enabled);
      if (profile.theme && UI_THEMES.some(t => t.id === profile.theme)) {
        setActiveThemeId(profile.theme as ThemeId);
        applyTheme(profile.theme);
      }
    }
  }, [profile]);

  // Handle live theme toggle & persist preferred theme to backend
  const handleSelectTheme = async (themeId: ThemeId) => {
    setActiveThemeId(themeId);
    const selected = applyTheme(themeId);

    // Save preferred theme to backend upon selection, ensuring it persists across sessions
    try {
      const payload: Partial<Profile> = {
        theme: themeId,
        username,
        status_text: statusText,
        tts_enabled: ttsEnabled,
      };

      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const updated = await res.json();
        onProfileUpdate(updated);
        toast.success(`Тема переключена: ${selected.name}`, {
          description: 'Сохранено на сервере и в облачном хранилище.',
          duration: 2500,
        });
      } else {
        toast.success(`Тема переключена: ${selected.name}`);
      }
    } catch (err) {
      console.error('Error saving preferred theme to backend:', err);
      toast.success(`Тема переключена: ${selected.name}`);
    }
  };

  // Save profile helper
  const saveProfileChanges = async (partial?: Partial<Profile>) => {
    setIsSaving(true);
    try {
      const payload: Partial<Profile> = {
        username,
        status_text: statusText,
        tts_enabled: ttsEnabled,
        theme: activeThemeId,
        ...partial,
      };

      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const updated = await res.json();
        onProfileUpdate(updated);
      }
    } catch (err) {
      console.error('Error updating profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const currentTheme = UI_THEMES.find(t => t.id === activeThemeId) || UI_THEMES[0];

  return (
    // 0px distance from left and right edges of screen for background, full-width visual container
    <div 
      id="profile-cabinet-root" 
      className="w-full h-full m-0 p-0 left-0 right-0 bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col overflow-hidden select-none transition-colors duration-500"
    >
      {/* Top Header Bar - Full-width 0px margin, consistent 2px UI element edge spacing */}
      <header className="w-full left-0 right-0 m-0 mx-0 py-2.5 px-[2px] bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between z-10 flex-shrink-0 shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-[8px]">
          <button
            id="cabinet-back-button"
            onClick={onBack}
            className="min-h-[44px] min-w-[44px] p-2.5 rounded-lg bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-color)] text-[var(--text-primary)] flex items-center justify-center active:scale-[0.97] transition-all touch-manipulation"
            aria-label="Вернуться назад"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-[6px]">
              <User className="w-4 h-4 text-[var(--accent-primary)]" />
              Личный Кабинет
            </h1>
            <p className="text-[11px] text-[var(--text-muted)] font-mono">
              Профиль & Визуальное Оформление
            </p>
          </div>
        </div>

        <div className="flex items-center gap-[6px]">
          <span className="hidden sm:inline-flex items-center gap-[4px] px-2.5 py-1 rounded-full text-[10px] font-mono font-medium bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-color)]">
            <Award className="w-3 h-3" />
            Enterprise VIP
          </span>
          <button
            id="cabinet-save-all-btn"
            onClick={() => {
              saveProfileChanges();
              toast.success('Настройки профиля сохранены');
            }}
            disabled={isSaving}
            className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--bg-primary)] font-semibold text-xs flex items-center gap-[6px] shadow-sm active:scale-[0.97] hover:opacity-95 transition-all touch-manipulation font-mono"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Запись...' : 'Сохранить'}</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content Container - 0px margins on left/right, consistent 2px spacing for UI elements */}
      <div 
        id="profile-cabinet-scrollable" 
        className="flex-1 w-full m-0 mx-0 overflow-y-auto overflow-x-hidden px-[2px] py-2 space-y-[6px] touch-pan-y overscroll-y-contain pb-28"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        
        {/* User Identity Card - Full-width 0px margin, consistent 2px spacing from viewport edges */}
        <section 
          id="cabinet-user-card"
          className="w-full m-0 mx-0 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-md relative overflow-hidden transition-all duration-300"
        >
          {/* Subtle Accent Glow Flare */}
          <div 
            className="absolute top-0 right-0 w-36 h-36 rounded-full blur-3xl pointer-events-none opacity-20 -mr-10 -mt-10"
            style={{ background: 'var(--accent-primary)' }}
          />

          <div className="flex items-center gap-[12px]">
            {/* Avatar with touch ripple */}
            <div className="relative flex-shrink-0">
              <img
                src={profile?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                alt="Аватар пользователя"
                className="w-14 h-14 rounded-lg object-cover border-2 border-[var(--border-color)] shadow-sm"
              />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[var(--bg-card)] flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              </span>
            </div>

            {/* User Meta Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-[6px]">
                {isEditingUsername ? (
                  <div className="flex items-center gap-[4px] w-full">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="min-h-[44px] flex-1 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-focus)] text-sm text-[var(--text-primary)] font-bold focus:outline-none touch-manipulation"
                      autoFocus
                    />
                    <button
                      onClick={() => {
                        setIsEditingUsername(false);
                        saveProfileChanges();
                        toast.success('Имя обновлено');
                      }}
                      className="min-h-[44px] min-w-[44px] p-2.5 rounded-lg bg-[var(--accent-primary)] text-[var(--bg-primary)] flex items-center justify-center active:scale-[0.97] touch-manipulation"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-[8px]">
                    <h2 className="text-base font-bold text-[var(--text-primary)] truncate">
                      {username}
                    </h2>
                    <button
                      onClick={() => setIsEditingUsername(true)}
                      className="min-h-[44px] min-w-[44px] p-2 text-[var(--text-muted)] hover:text-[var(--accent-primary)] active:scale-95 transition-colors touch-manipulation flex items-center justify-center"
                      title="Редактировать имя"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-xs text-[var(--text-secondary)] truncate flex items-center gap-[4px] mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] inline-block flex-shrink-0" />
                {statusText}
              </p>
              
              <div className="flex items-center gap-[8px] mt-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-color)]">
                  ID: {profile?.id || 'usr_kan_882'}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-elevated)] text-[var(--accent-secondary)] border border-[var(--border-color)]">
                  Тема: {currentTheme.name}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-[6px] mt-3 pt-3 border-t border-[var(--border-color)]">
            <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
              <span className="text-[10px] font-mono text-[var(--text-muted)] block">Компаньоны</span>
              <span className="text-sm font-bold text-[var(--text-primary)] font-mono">3 активных</span>
            </div>
            <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
              <span className="text-[10px] font-mono text-[var(--text-muted)] block">Токены ИИ</span>
              <span className="text-sm font-bold text-[var(--accent-primary)] font-mono">12,847+</span>
            </div>
            <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
              <span className="text-[10px] font-mono text-[var(--text-muted)] block">Связь MK</span>
              <span className="text-sm font-bold text-[var(--accent-secondary)] font-mono">100% Онлайн</span>
            </div>
          </div>
        </section>

        {/* PRIMARY FEATURE: Aesthetic UI Themes Selector - Full-width 0px margin, consistent 2px spacing */}
        <section 
          id="cabinet-theme-selector-section"
          className="w-full m-0 mx-0 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-md space-y-[8px] transition-all duration-300"
        >
          {/* Section Header */}
          <div className="flex items-center justify-between pb-1 border-b border-[var(--border-color)]">
            <div className="flex items-center gap-[6px]">
              <div className="p-1.5 rounded-lg bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Эстетические Темы Интерфейса
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Переключение глобальных CSS-переменных темы оформления
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-color)]">
              {UI_THEMES.length} стиля
            </span>
          </div>

          {/* Theme Switcher Cards List - Fully Touchscreen Friendly with 56px+ touch targets and active feedback */}
          <div className="space-y-[6px] pt-1">
            {UI_THEMES.map((theme) => {
              const isSelected = activeThemeId === theme.id;

              return (
                <button
                  key={theme.id}
                  id={`theme-card-${theme.id}`}
                  onClick={() => handleSelectTheme(theme.id)}
                  className={`w-full m-0 mx-0 min-h-[56px] text-left p-3 rounded-lg border transition-all duration-200 active:scale-[0.98] touch-manipulation relative overflow-hidden flex flex-col gap-[6px] ${
                    isSelected 
                      ? 'border-[var(--border-focus)] bg-[var(--bg-card-hover)] shadow-md ring-1 ring-[var(--accent-primary)]' 
                      : 'border-[var(--border-color)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Top Bar inside Card: Title, Badge, and Radio Check */}
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-[8px]">
                      {/* Interactive Radio Circle Target (Min 44px hit space) */}
                      <div 
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                          isSelected 
                            ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--bg-primary)] shadow-sm' 
                            : 'border-[var(--border-color)] bg-[var(--bg-secondary)]'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-[6px]">
                          <span className="text-sm font-bold text-[var(--text-primary)]">
                            {theme.name}
                          </span>
                          <span className="text-[10px] font-medium text-[var(--text-muted)]">
                            ({theme.russianName})
                          </span>
                        </div>
                        <span className="text-[11px] text-[var(--text-secondary)] block">
                          {theme.subtitle}
                        </span>
                      </div>
                    </div>

                    {/* Badge */}
                    <span 
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border flex-shrink-0 ${
                        isSelected 
                          ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/40' 
                          : 'bg-[var(--bg-secondary)] text-[var(--text-muted)] border-[var(--border-color)]'
                      }`}
                    >
                      {theme.badge}
                    </span>
                  </div>

                  {/* Aesthetic Description */}
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed pl-8">
                    {theme.description}
                  </p>

                  {/* Swatches Palette Bar showing actual theme CSS values */}
                  <div className="flex items-center justify-between pl-8 pt-1">
                    <div className="flex items-center gap-[4px]">
                      {theme.previewSwatches.map((colorHex, idx) => (
                        <div
                          key={idx}
                          className="w-5 h-5 rounded-md border border-white/20 shadow-inner"
                          style={{ backgroundColor: colorHex }}
                          title={colorHex}
                        />
                      ))}
                    </div>

                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                      {isSelected ? '✓ Активна сейчас' : 'Нажмите для выбора'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Global CSS Variables Real-Time Inspector - Full-width 0px margin, consistent 2px spacing */}
        <section 
          id="cabinet-css-inspector"
          className="w-full m-0 mx-0 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-md space-y-[8px]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
              <Cpu className="w-4 h-4 text-[var(--accent-secondary)]" />
              <h4 className="text-xs font-bold text-[var(--text-primary)] font-mono">
                Глобальные CSS-Переменные (:root)
              </h4>
            </div>
            <button
              onClick={() => setShowCssVariables(!showCssVariables)}
              className="min-h-[44px] px-2 text-[10px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-[0.97] touch-manipulation flex items-center"
            >
              {showCssVariables ? 'Скрыть [−]' : 'Показать [+]'}
            </button>
          </div>

          {showCssVariables && (
            <div className="space-y-[6px] pt-1">
              <p className="text-[11px] text-[var(--text-muted)]">
                Каждая тема мгновенно переопределяет глобальный стек CSS-переменных, влияющих на фон, карточки, акцентные свечения и текст:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[6px] font-mono text-[11px]">
                <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">--bg-primary</span>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: 'var(--bg-primary)' }} />
                    <span className="text-[var(--text-primary)] font-semibold">{currentTheme.colors.bgPrimary}</span>
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">--bg-secondary</span>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: 'var(--bg-secondary)' }} />
                    <span className="text-[var(--text-primary)] font-semibold">{currentTheme.colors.bgSecondary}</span>
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">--accent-primary</span>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: 'var(--accent-primary)' }} />
                    <span className="text-[var(--accent-primary)] font-semibold">{currentTheme.colors.accentPrimary}</span>
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">--accent-secondary</span>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: 'var(--accent-secondary)' }} />
                    <span className="text-[var(--accent-secondary)] font-semibold">{currentTheme.colors.accentSecondary}</span>
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">--text-primary</span>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: 'var(--text-primary)' }} />
                    <span className="text-[var(--text-primary)] font-semibold">{currentTheme.colors.textPrimary}</span>
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-between">
                  <span className="text-[var(--text-muted)]">--border-color</span>
                  <div className="flex items-center gap-[6px]">
                    <span className="w-3 h-3 rounded-full border border-white/20" style={{ background: 'var(--border-color)' }} />
                    <span className="text-[var(--text-primary)] font-semibold">{currentTheme.colors.borderColor}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Audio & Neural Interaction Preferences - Full-width 0px margin, consistent 2px spacing */}
        <section 
          id="cabinet-preferences"
          className="w-full m-0 mx-0 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-md space-y-[8px]"
        >
          <h4 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-[6px]">
            <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" />
            Синтез Речи и Голосовые Настройки
          </h4>

          {/* TTS Toggle Switch - Touch target >= 48px */}
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] min-h-[48px]">
            <div>
              <span className="text-xs font-semibold text-[var(--text-primary)] block">
                Озвучивание реплик ИИ (TTS WebSpeech)
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">
                Автоматическое чтение ответов Альтары, Артура и Евы
              </span>
            </div>

            <button
              onClick={() => {
                const nextVal = !ttsEnabled;
                setTtsEnabled(nextVal);
                saveProfileChanges({ tts_enabled: nextVal });
                toast.info(nextVal ? 'Озвучивание включено' : 'Озвучивание отключено');
              }}
              className={`w-12 h-7 rounded-full transition-colors relative flex items-center p-0.5 active:scale-95 touch-manipulation ${
                ttsEnabled ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-secondary)] border border-[var(--border-color)]'
              }`}
              aria-label="Переключить озвучивание"
            >
              <div 
                className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${
                  ttsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Navigation Quick Links - Full-width 0px margin, consistent 2px spacing */}
        <section 
          id="cabinet-quick-links"
          className="w-full m-0 mx-0 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] p-3 shadow-md space-y-[6px]"
        >
          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
            Быстрый переход
          </span>

          <div className="grid grid-cols-2 gap-[6px]">
            <button
              onClick={() => onNavigate('roster')}
              className="min-h-[48px] p-2.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-color)] text-left flex items-center justify-between active:scale-[0.98] transition-all touch-manipulation"
            >
              <div>
                <span className="text-xs font-semibold text-[var(--text-primary)] block">Галерея ИИ</span>
                <span className="text-[10px] text-[var(--text-muted)]">Выбор компаньона</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--accent-primary)]" />
            </button>

            <button
              onClick={() => onNavigate('dialogues')}
              className="min-h-[48px] p-2.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-color)] text-left flex items-center justify-between active:scale-[0.98] transition-all touch-manipulation"
            >
              <div>
                <span className="text-xs font-semibold text-[var(--text-primary)] block">Диалоги</span>
                <span className="text-[10px] text-[var(--text-muted)]">История бесед</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--accent-primary)]" />
            </button>
          </div>
        </section>

        {/* Footer info note */}
        <div className="w-full text-center py-3 text-[10px] text-[var(--text-muted)] font-mono">
          Инфинити-Сити • Neural Companion Core v2.4 • Все изменения синхронизируются
        </div>

      </div>
    </div>
  );
}
