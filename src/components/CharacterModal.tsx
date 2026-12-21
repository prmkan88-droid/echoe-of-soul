/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Sparkles, User, Shield, Video, Volume2 } from 'lucide-react';
import { Agent } from '../types';
import { toast } from 'sonner';

interface CharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  character: Agent | null;
}

export function CharacterModal({ isOpen, onClose, onSuccess, character }: CharacterModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Собеседник');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [baseAvatarUrl, setBaseAvatarUrl] = useState('');
  const [avatarPrompt, setAvatarPrompt] = useState('');
  const [faceBodyDescription, setFaceBodyDescription] = useState('');
  const [pitch, setPitch] = useState(1.0);
  const [rate, setRate] = useState(0.95);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (character) {
      setName(character.name);
      setRole(character.role);
      setSystemPrompt(character.system_prompt);
      setBaseAvatarUrl(character.base_avatar_url);
      setAvatarPrompt(character.avatar_prompt);
      setFaceBodyDescription(character.face_body_description);
      setPitch(character.voice_settings?.pitch ?? 1.0);
      setRate(character.voice_settings?.rate ?? 0.95);
    } else {
      // Defaults for a new character
      setName('');
      setRole('Собеседник');
      setSystemPrompt('Ты — эмпатичный ИИ-компаньон. Отвечай мягко, тепло, на русском языке.');
      setBaseAvatarUrl('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600');
      setAvatarPrompt('Futuristic cyberpunk character, cinematic portrait, warm lighting, high quality');
      setFaceBodyDescription('Симпатичные черты лица, современная одежда, открытый и доброжелательный взгляд.');
      setPitch(1.0);
      setRate(0.95);
    }
  }, [character, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Пожалуйста, введите имя персонажа');
      return;
    }

    setLoading(true);
    try {
      const payload: Partial<Agent> = {
        id: character?.id || undefined,
        name,
        role,
        system_prompt: systemPrompt,
        base_avatar_url: baseAvatarUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600',
        avatar_prompt: avatarPrompt,
        face_body_description: faceBodyDescription,
        voice_settings: {
          lang: 'ru-RU',
          pitch,
          rate,
        }
      };

      const response = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to save character');

      toast.success(character ? 'Персонаж успешно обновлен!' : 'Новый ИИ-компаньон создан!');
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Ошибка при сохранении персонажа');
    } finally {
      setLoading(false);
    }
  };

  const loadRandomAvatar = () => {
    const urls = [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400',
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400'
    ];
    setBaseAvatarUrl(urls[Math.floor(Math.random() * urls.length)]);
    toast.success('Случайный аватар выбран!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-[8px] sm:p-[16px] bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#120a28]/95 border border-purple-500/20 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(139,92,246,0.15)] flex flex-col max-h-[92vh] my-auto">
        
        {/* Header */}
        <header className="p-[16px] border-b border-purple-300/10 flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-[8px]">
            <div className="p-2 rounded-xl bg-purple-500/20 text-[#f472d0]">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-display">
                {character ? 'Редактировать Компаньона' : 'Создать ИИ-Компаньона'}
              </h3>
              <p className="text-[10px] text-purple-300/50 uppercase tracking-widest font-mono">
                {character ? 'Настройка матрицы разума' : 'Инициализация матрицы души'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-purple-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-[16px] space-y-[12px] scrollbar-thin">
          
          {/* Main Info Section */}
          <div className="space-y-[6px]">
            <label className="text-[10px] uppercase font-mono tracking-wider text-purple-300/70 block">
              Основная информация
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[8px]">
              <div>
                <span className="text-[11px] text-purple-200 block mb-1">Имя Компаньона</span>
                <div className="relative flex items-center">
                  <User className="absolute left-3 w-3.5 h-3.5 text-purple-300/50" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Например: Альтара, Артур..."
                    className="w-full h-10 pl-9 pr-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
              </div>
              <div>
                <span className="text-[11px] text-purple-200 block mb-1">Роль / Род занятий</span>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Например: Инженер, Детектив, Эмпат"
                  className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* System Prompt Instructions */}
          <div className="space-y-[4px]">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-purple-200 block">
                Инструкции поведения (Системный промпт)
              </label>
              <span className="text-[9px] font-mono text-purple-300/50 uppercase">Память ядра</span>
            </div>
            <textarea
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Опишите характер, манеру общения, лексику и тайны вашего персонажа..."
              className="w-full p-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* Visual Profile Avatar Details */}
          <div className="space-y-[6px]">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-mono tracking-wider text-purple-300/70 block">
                Визуальный Облик и Фото-генератор
              </label>
              <button
                type="button"
                onClick={loadRandomAvatar}
                className="text-[10px] text-[#f472d0] hover:underline font-mono"
              >
                Случайное фото
              </button>
            </div>
            
            <div className="space-y-[8px]">
              <div>
                <span className="text-[11px] text-purple-200 block mb-1">Ссылка на базовый аватар (URL)</span>
                <input
                  type="text"
                  value={baseAvatarUrl}
                  onChange={(e) => setBaseAvatarUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors font-mono"
                />
              </div>

              <div className="grid grid-cols-1 gap-[8px]">
                <div>
                  <span className="text-[11px] text-purple-200 block mb-1">Описание лица и телосложения (для сохранения внешности)</span>
                  <input
                    type="text"
                    value={faceBodyDescription}
                    onChange={(e) => setFaceBodyDescription(e.target.value)}
                    placeholder="Например: янтарные волосы, оранжевый имплант на виске, комбинезон"
                    className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-purple-200 block mb-1">Базовый промпт для ИИ-генератора образов</span>
                  <input
                    type="text"
                    value={avatarPrompt}
                    onChange={(e) => setAvatarPrompt(e.target.value)}
                    placeholder="cyberpunk female engineer portrait, glowing orange light reflections, techwear"
                    className="w-full h-10 px-3 bg-white/5 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Voice configuration */}
          <div className="space-y-[6px]">
            <label className="text-[10px] uppercase font-mono tracking-wider text-purple-300/70 block">
              Настройки синтеза речи (TTS)
            </label>
            <div className="grid grid-cols-2 gap-[8px] bg-white/5 p-3 rounded-2xl border border-purple-300/5">
              <div>
                <span className="text-[11px] text-purple-200 block mb-1">Тон голоса (Pitch): {pitch}</span>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.05"
                  value={pitch}
                  onChange={(e) => setPitch(parseFloat(e.target.value))}
                  className="w-full accent-[#f472d0]"
                />
              </div>
              <div>
                <span className="text-[11px] text-purple-200 block mb-1">Скорость (Rate): {rate}</span>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.05"
                  value={rate}
                  onChange={(e) => setRate(parseFloat(e.target.value))}
                  className="w-full accent-[#f472d0]"
                />
              </div>
            </div>
          </div>

        </form>

        {/* Footer actions */}
        <footer className="p-[16px] border-t border-purple-300/10 bg-black/40 flex items-center justify-end gap-[8px]">
          <button
            type="button"
            onClick={onClose}
            className="px-[16px] h-11 bg-white/5 hover:bg-white/10 border border-purple-300/20 text-[#f8f0ff] rounded-2xl text-xs font-semibold transition-colors"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-[24px] h-11 bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] hover:opacity-95 text-white rounded-2xl text-xs font-semibold shadow-lg shadow-[#d946a8]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
            ) : (
              <>
                <Shield className="w-3.5 h-3.5" />
                Сохранить матрицу
              </>
            )}
          </button>
        </footer>

      </div>
    </div>
  );
}
