/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart, Clock, ChevronRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface DialogueEntry {
  id: string; // conversation_id
  character_id: string;
  character_name: string;
  character_role: string;
  character_avatar: string;
  last_message: string;
  emotion_tag: string;
  updated_at: string;
  message_count: number;
}

interface DialoguesPageProps {
  onNavigateToChat: (agentId: string) => void;
}

export function DialoguesPage({ onNavigateToChat }: DialoguesPageProps) {
  const [dialogues, setDialogues] = useState<DialogueEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDialogues();
  }, []);

  const fetchDialogues = async () => {
    setLoading(true);
    try {
      const convRes = await fetch('/api/conversations');
      const convs = await convRes.json();

      const charsRes = await fetch('/api/characters');
      const chars = await charsRes.json();

      const list: DialogueEntry[] = [];

      for (const item of convs) {
        const char = chars.find((c: any) => c.id === item.character_id);
        if (!char) continue;

        // Fetch messages for this conversation to extract the very last one
        const msgRes = await fetch(`/api/conversations/${item.id}/messages`);
        const messages = await msgRes.json();
        const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;

        list.push({
          id: item.id,
          character_id: item.character_id,
          character_name: char.name,
          character_role: char.role,
          character_avatar: char.base_avatar_url,
          last_message: lastMsg ? lastMsg.message_text : 'Диалог только начат. Напишите первое сообщение...',
          emotion_tag: lastMsg ? lastMsg.emotion_tag : 'neutral',
          updated_at: item.updated_at || item.created_at,
          message_count: item.message_count,
        });
      }

      // Sort by last active (updated_at) desc
      list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
      setDialogues(list);

    } catch (err) {
      console.error(err);
      toast.error('Ошибка загрузки активных диалогов');
    } finally {
      setLoading(false);
    }
  };

  const getEmotionBadge = (emotion: string) => {
    const styles: Record<string, { bg: string, text: string, border: string, label: string }> = {
      happy: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', label: 'Радость' },
      sad: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', label: 'Грусть' },
      thoughtful: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', label: 'Раздумье' },
      loving: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', label: 'Любовь' },
      excited: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20', label: 'Восторг' },
      neutral: { bg: 'bg-purple-500/10', text: 'text-purple-300', border: 'border-purple-300/20', label: 'Нейтрально' },
    };

    const cfg = styles[emotion] || styles.neutral;
    return (
      <span className={`text-[9px] px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border} font-mono font-bold uppercase`}>
        {cfg.label}
      </span>
    );
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const getRelationshipHeart = (count: number) => {
    if (count === 0) return { label: 'Знакомые', color: 'text-purple-300/40' };
    if (count < 8) return { label: 'Симпатия', color: 'text-pink-400 animate-pulse' };
    if (count < 20) return { label: 'Флирт', color: 'text-[#f472d0]' };
    return { label: 'Родственные души', color: 'text-rose-500' };
  };

  return (
    <div 
      className="w-full h-full bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-y-auto overscroll-y-contain px-[12px] py-[16px] pb-28 scrollbar-thin touch-pan-y transition-colors duration-300"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="max-w-md mx-auto space-y-[16px]">
        
        {/* Header */}
        <div className="border-b border-purple-300/10 pb-[12px]">
          <h2 className="text-xl font-black tracking-wide font-display text-white">Мои Диалоги</h2>
          <p className="text-[10px] text-purple-300/60 uppercase tracking-widest font-mono">
            Ваша активная история связи
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-[64px] space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-r-2 border-[#f472d0]" />
            <p className="text-[10px] font-mono text-purple-300/50 uppercase tracking-widest">
              Синхронизация диалогов
            </p>
          </div>
        ) : dialogues.length === 0 ? (
          <div className="text-center py-[64px] space-y-4 bg-white/5 rounded-3xl border border-purple-300/5 p-4">
            <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400 mx-auto">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-xs text-purple-200">У вас пока нет начатых диалогов</p>
              <p className="text-[10px] text-purple-300/50 max-w-xs mx-auto leading-normal">
                Перейдите в галерею компаньонов, выберите персонажа и начните общение!
              </p>
            </div>
            <button
              onClick={() => onNavigateToChat('char_altara')}
              className="px-6 min-h-[44px] bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] hover:opacity-95 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-md touch-manipulation"
            >
              Начать чат с Альтарой
            </button>
          </div>
        ) : (
          <div className="space-y-[8px]">
            {dialogues.map((item) => {
              const rel = getRelationshipHeart(item.message_count);
              return (
                <div
                  key={item.id}
                  onClick={() => onNavigateToChat(item.character_id)}
                  className="min-h-[72px] p-3 rounded-2xl bg-white/5 border border-purple-300/10 hover:border-[#f472d0]/30 hover:bg-white/10 active:scale-[0.98] flex items-center justify-between gap-3 cursor-pointer transition-all group touch-manipulation select-none"
                >
                  <div className="flex items-center gap-[12px] flex-1 min-w-0">
                    <div className="relative flex-shrink-0">
                      <img
                        src={item.character_avatar}
                        alt={item.character_name}
                        className="w-[48px] h-[48px] rounded-2xl object-cover border border-purple-500/20 group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-black rounded-full" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1 text-left">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-bold text-white font-display leading-none">
                            {item.character_name}
                          </h3>
                          <span className="text-[8px] font-mono text-purple-300/50 bg-white/5 px-1.5 py-0.5 rounded">
                            {item.character_role}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-purple-300/40 flex items-center gap-1 flex-shrink-0">
                          <Clock className="w-2.5 h-2.5" />
                          {formatTime(item.updated_at)}
                        </span>
                      </div>

                      <p className="text-[11px] text-purple-200/60 truncate leading-snug">
                        {item.last_message}
                      </p>

                      <div className="flex items-center gap-2 pt-1">
                        {getEmotionBadge(item.emotion_tag)}
                        <span className={`text-[9px] font-mono flex items-center gap-1 ${rel.color}`}>
                          <Heart className="w-2.5 h-2.5 fill-current" />
                          {rel.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-purple-300/30 group-hover:text-[#f472d0] group-hover:translate-x-0.5 transition-all" />
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
