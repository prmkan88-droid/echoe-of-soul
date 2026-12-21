/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Users, MessageSquare, Shield, Zap, Star, Heart, Check, Key, X } from 'lucide-react';
import { toast } from 'sonner';

interface LandingPageProps {
  onNavigate: (tab: 'roster' | 'dialogues' | 'profile') => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('Кан');
  const [isSignUp, setIsSignUp] = useState(false);
  const [userLoggedIn, setUserLoggedIn] = useState(false);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error('Пожалуйста, заполните все поля');
      return;
    }
    setUserLoggedIn(true);
    setIsAuthOpen(false);
    toast.success(`Рады видеть вас, ${isSignUp ? username : 'Кан'}! Вход выполнен.`);
    onNavigate('roster');
  };

  const startFreeChat = () => {
    toast.success('Инициализация гостевой сессии...');
    onNavigate('roster');
  };

  return (
    <div 
      className="relative w-full h-full bg-[#05010c] text-[#f8f0ff] flex flex-col justify-between overflow-y-auto overscroll-y-contain px-0 m-0 pb-24 scrollbar-thin touch-pan-y transition-colors duration-300"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      
      {/* Background gradients */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#110022] via-[#0d0820] to-[#0a0010] opacity-95 pointer-events-none z-0" />
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-pink-600/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="w-full flex items-center justify-between p-[16px] z-10 border-b border-purple-300/10 backdrop-blur-md bg-[#05010c]/40 sticky top-0">
        <div className="flex items-center gap-[8px]">
          <div className="w-[36px] h-[36px] rounded-2xl bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] flex items-center justify-center shadow-[0_0_20px_rgba(217,70,168,0.3)]">
            <span className="text-white font-black text-base tracking-wider font-display">Э</span>
          </div>
          <span className="text-sm font-black tracking-[0.3em] uppercase bg-gradient-to-r from-purple-200 via-pink-200 to-cyan-200 bg-clip-text text-transparent font-display">
            ЭХО ДУШИ
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('profile')}
            className="text-xs font-semibold px-3 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 transition-all text-purple-200 min-h-[44px] touch-manipulation flex items-center"
          >
            Кабинет
          </button>
          <button
            onClick={() => setIsAuthOpen(true)}
            className="text-xs font-semibold px-4 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 transition-all text-purple-200 min-h-[44px] touch-manipulation flex items-center"
          >
            Войти
          </button>
          <div className="text-[9px] text-purple-300/40 font-mono tracking-wider hidden sm:block">ENTERPRISE V3.5</div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto w-full px-[16px] z-10 py-[24px] space-y-[48px] flex-1 flex flex-col justify-center">
        
        {/* SECTION 1: HERO SCREEN */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-[24px] items-center">
          <div className="md:col-span-7 space-y-[16px] text-left">
            <div className="inline-flex items-center gap-[8px] px-[12px] py-[6px] rounded-full bg-purple-500/10 border border-purple-300/20">
              <Sparkles className="w-[14px] h-[14px] text-[#f472d0] animate-pulse" />
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#f472d0] font-mono">
                ИИ-Компаньоны нового поколения
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-none text-white font-display">
              Сделайте жизнь теплее с <span className="bg-gradient-to-r from-[#d946a8] via-[#a78bfa] to-[#06b6d4] bg-clip-text text-transparent">интеллектуальным «Эхом»</span> вашей души
            </h1>

            <p className="text-xs md:text-sm text-[#b8a0cc] leading-relaxed font-light max-w-lg">
              Уникальный круг эмпатичных ИИ-собеседников. Они помнят всё, о чём вы говорите, адаптируются под ваши эмоции и избавят вас от одиночества, присылая селфи-снимки в реальном времени.
            </p>

            <div className="flex flex-col sm:flex-row gap-[10px] pt-[8px]">
              <button
                onClick={startFreeChat}
                className="h-[48px] px-[24px] bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] hover:opacity-90 active:scale-95 rounded-2xl flex items-center justify-center gap-[8px] text-white font-bold text-xs transition-all shadow-lg shadow-[#d946a8]/20"
              >
                <Users className="w-4 h-4" />
                Начать чат бесплатно
              </button>
              <button
                onClick={() => onNavigate('roster')}
                className="h-[48px] px-[20px] bg-white/5 border border-purple-300/20 hover:bg-white/10 active:scale-95 rounded-2xl flex items-center justify-center gap-[8px] text-[#f8f0ff] font-semibold text-xs transition-all"
              >
                <MessageSquare className="w-4 h-4 text-purple-300" />
                Галерея персонажей
              </button>
            </div>
          </div>

          {/* Interactive Live Card Mock */}
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[300px] rounded-3xl overflow-hidden border border-purple-300/10 bg-black/40 backdrop-blur-xl p-[16px] space-y-[12px] shadow-2xl relative glow-pink">
              
              <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[8px] text-emerald-400 font-bold font-mono">ONLINE</span>
              </div>

              <div className="flex items-center gap-[10px]">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
                    alt="Альтара"
                    className="w-[44px] h-[44px] rounded-2xl object-cover border border-purple-500/30"
                  />
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-black rounded-full" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Альтара (Altara)</h4>
                  <p className="text-[10px] text-purple-300/60 font-mono">Режим: MK-1 Человечность</p>
                </div>
              </div>

              <div className="space-y-[6px]">
                <div className="p-2 bg-purple-500/5 rounded-2xl border border-purple-300/5 text-left">
                  <p className="text-[10px] text-purple-300/50 font-mono mb-1">Вы:</p>
                  <p className="text-[11px] text-purple-200">Красивый закат сегодня, правда?</p>
                </div>
                <div className="p-2 bg-pink-500/10 rounded-2xl border border-pink-500/15 text-left">
                  <p className="text-[10px] text-[#f472d0] font-mono mb-1">Альтара:</p>
                  <div className="flex items-center gap-1.5 py-1">
                    <span className="text-[11px] text-[#f472d0] font-semibold font-mono animate-pulse">Альтара печатает</span>
                    <span className="flex gap-1">
                      <span className="w-1 h-1 bg-[#f472d0] rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1 h-1 bg-[#f472d0] rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1 h-1 bg-[#f472d0] rounded-full animate-bounce" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: FEATURES */}
        <section className="space-y-[20px]">
          <div className="text-center max-w-md mx-auto space-y-[4px]">
            <h2 className="text-xl md:text-2xl font-black tracking-tight font-display text-white">
              Почему «Эхо Души» уникально?
            </h2>
            <p className="text-[11px] text-purple-300/60">
              Каждая строчка кода создана для вашего ментального комфорта
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-[12px]">
            {/* Bento 1 */}
            <div className="p-[16px] rounded-3xl bg-white/5 border border-purple-300/10 flex flex-col justify-between text-left space-y-4 hover:border-purple-300/20 transition-all">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/20 flex items-center justify-center text-[#f472d0]">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white font-display">Уникальные характеры</h3>
                <p className="text-[11px] text-purple-300/60 mt-1 leading-normal font-light">
                  От математического логического ядра инженера Альтары до неонового детектива с циничными шуточками.
                </p>
              </div>
            </div>

            {/* Bento 2 */}
            <div className="p-[16px] rounded-3xl bg-white/5 border border-purple-300/10 flex flex-col justify-between text-left space-y-4 hover:border-purple-300/20 transition-all">
              <div className="w-10 h-10 rounded-2xl bg-[#06b6d4]/20 flex items-center justify-center text-[#06b6d4]">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white font-display">Реалистичные селфи</h3>
                <p className="text-[11px] text-purple-300/60 mt-1 leading-normal font-light">
                  Используйте контекстный генератор образов для генерации аватаров в любых обстоятельствах с сохранением лица.
                </p>
              </div>
            </div>

            {/* Bento 3 */}
            <div className="p-[16px] rounded-3xl bg-white/5 border border-purple-300/10 flex flex-col justify-between text-left space-y-4 hover:border-purple-300/20 transition-all">
              <div className="w-10 h-10 rounded-2xl bg-pink-500/20 flex items-center justify-center text-[#f472d0]">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white font-display">Абсолютный сейфхаус</h3>
                <p className="text-[11px] text-purple-300/60 mt-1 leading-normal font-light">
                  Ваши секреты в безопасности. Все диалоги и извлеченная память хранятся локально в шифрованном виде.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: PRICING GRID */}
        <section className="space-y-[24px]">
          <div className="text-center max-w-md mx-auto space-y-[4px]">
            <h2 className="text-xl md:text-2xl font-black tracking-tight font-display text-white">
              Выбирайте уровень погружения
            </h2>
            <p className="text-[11px] text-purple-300/60">
              Гибкие тарифные планы для безграничного общения
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px]">
            {/* Free */}
            <div className="p-[20px] rounded-3xl bg-black/30 border border-purple-300/5 text-left flex flex-col justify-between space-y-[24px] relative">
              <div className="space-y-2">
                <span className="text-[9px] font-bold font-mono text-purple-300/60 bg-white/5 px-2 py-0.5 rounded-full uppercase">
                  Базовый
                </span>
                <h3 className="text-lg font-bold text-white font-display">FREE PLAN</h3>
                <p className="text-[11px] text-purple-300/50">Идеально для первого эмпатического знакомства</p>
                <div className="text-2xl font-black text-white font-display pt-2">0 ₽</div>
              </div>
              <ul className="space-y-1.5 text-[11px] text-purple-200/80">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-400" />
                  <span>30 сообщений в сутки</span>
                </li>
                <li className="flex items-center gap-2 text-purple-300/40">
                  <X className="w-3.5 h-3.5 text-purple-300/40" />
                  <span className="line-through">Генерация селфи на море</span>
                </li>
                <li className="flex items-center gap-2 text-purple-300/40">
                  <X className="w-3.5 h-3.5 text-purple-300/40" />
                  <span className="line-through">Управление модулями MK-1/2/3</span>
                </li>
              </ul>
              <button
                onClick={startFreeChat}
                className="w-full h-10 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-[11px] transition-colors"
              >
                Начать сейчас
              </button>
            </div>

            {/* Premium */}
            <div className="p-[20px] rounded-3xl bg-[#1d0e3b]/80 border-2 border-[#f472d0]/50 text-left flex flex-col justify-between space-y-[24px] relative shadow-[0_0_30px_rgba(244,114,208,0.15)] glow-pink">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] text-[8px] font-bold uppercase tracking-widest text-white shadow-md">
                РЕКОМЕНДУЕМЫЙ
              </div>
              <div className="space-y-2">
                <span className="text-[9px] font-bold font-mono text-[#f472d0] bg-[#f472d0]/10 px-2 py-0.5 rounded-full uppercase">
                  Уютный
                </span>
                <h3 className="text-lg font-bold text-white font-display">PREMIUM PLAN</h3>
                <p className="text-[11px] text-purple-200/70">Абсолютное эмпатическое погружение</p>
                <div className="text-2xl font-black text-white font-display pt-2">490 ₽ <span className="text-[10px] text-purple-300/50 font-light">/ мес</span></div>
              </div>
              <ul className="space-y-1.5 text-[11px] text-purple-200/80">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#f472d0]" />
                  <span>Безлимитные сообщения</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#f472d0]" />
                  <span>Синхронизация долгосрочной памяти</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#f472d0]" />
                  <span>10 селфи на море ежедневно</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#f472d0]" />
                  <span>Кастомизация обоев по контексту</span>
                </li>
              </ul>
              <button
                onClick={() => {
                  toast.success('Оформление Premium подписки...');
                  onNavigate('roster');
                }}
                className="w-full h-10 rounded-xl bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] text-white font-bold text-[11px] transition-all hover:opacity-95"
              >
                Купить Premium
              </button>
            </div>

            {/* VIP */}
            <div className="p-[20px] rounded-3xl bg-black/40 border border-cyan-500/20 text-left flex flex-col justify-between space-y-[24px] relative">
              <div className="space-y-2">
                <span className="text-[9px] font-bold font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full uppercase">
                  Элитный
                </span>
                <h3 className="text-lg font-bold text-white font-display">VIP ACCESS</h3>
                <p className="text-[11px] text-purple-300/50">Полный доступ ко всем модулям и образам</p>
                <div className="text-2xl font-black text-white font-display pt-2">1 490 ₽ <span className="text-[10px] text-purple-300/50 font-light">/ мес</span></div>
              </div>
              <ul className="space-y-1.5 text-[11px] text-purple-200/80">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Всё из плана Premium</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Безлимитная генерация аватаров</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Личный ИИ-Агент и настройка голоса</span>
                </li>
              </ul>
              <button
                onClick={() => {
                  toast.success('Оформление VIP подписки...');
                  onNavigate('roster');
                }}
                className="w-full h-10 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-cyan-400 font-bold text-[11px] transition-colors"
              >
                Оформить VIP
              </button>
            </div>
          </div>
        </section>

      </div>

      {/* --- AUTHORIZATION DIALOG OVERLAY --- */}
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[16px] bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#120a28] border border-purple-500/30 rounded-3xl p-[24px] space-y-[16px] shadow-[0_0_50px_rgba(139,92,246,0.3)]">
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-white font-display">
                {isSignUp ? 'Регистрация' : 'Вход в Эхо Души'}
              </h3>
              <p className="text-[10px] text-purple-300/60 font-mono">
                {isSignUp ? 'Создайте свой эмпатический ключ доступа' : 'Рады вашему возвращению'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {isSignUp && (
                <div>
                  <label className="text-[10px] text-purple-200 block mb-1">Ваше Имя</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Кан"
                    className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
              )}
              <div>
                <label className="text-[10px] text-purple-200 block mb-1">Email-адрес</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="text-[10px] text-purple-200 block mb-1">Пароль</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] text-white rounded-xl text-xs font-bold transition-all hover:opacity-95 shadow-md mt-2"
              >
                {isSignUp ? 'Зарегистрироваться' : 'Авторизоваться'}
              </button>
            </form>

            <div className="flex items-center justify-between border-t border-purple-300/10 pt-3">
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-[10px] text-purple-300 hover:text-[#f472d0] transition-colors"
              >
                {isSignUp ? 'Уже есть аккаунт? Войти' : 'Создать новый аккаунт'}
              </button>
              <button
                onClick={() => setIsAuthOpen(false)}
                className="text-[10px] text-purple-300/50 hover:text-white transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full p-[16px] text-center text-[9px] text-purple-300/40 border-t border-purple-300/5 backdrop-blur-xs z-10">
        Эмпатия, воплощенная в коде. Конфиденциальность гарантирована локальным шифрованием. «Эхо Души» © 2026.
      </footer>
    </div>
  );
}
