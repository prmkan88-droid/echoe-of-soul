/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Agent, Conversation } from '../types';
import { Plus, MessageSquare, Edit3, Heart, Search, Filter, Sparkles } from 'lucide-react';
import { CharacterModal } from './CharacterModal';
import { toast } from 'sonner';

interface RosterPageProps {
  onNavigateToChat: (agentId: string) => void;
}

export function RosterPage({ onNavigateToChat }: RosterPageProps) {
  const [characters, setCharacters] = useState<Agent[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Agent | null>(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'alphabetical'>('newest');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const charRes = await fetch('/api/characters');
      const chars = await charRes.json();
      setCharacters(chars);

      const convRes = await fetch('/api/conversations');
      const convs = await convRes.json();
      setConversations(convs);
    } catch (err) {
      console.error(err);
      toast.error('Ошибка загрузки галереи компаньонов');
    } finally {
      setLoading(false);
    }
  };

  // Relationship Level Helper
  const getRelationshipLevel = (charId: string) => {
    const conv = conversations.find(c => c.character_id === charId);
    const count = conv?.message_count ?? 0;
    if (count === 0) return { label: 'Незнакомцы', level: 0, percent: 10 };
    if (count < 8) return { label: 'Знакомые', level: 1, percent: 35 };
    if (count < 20) return { label: 'Флирт', level: 2, percent: 65 };
    return { label: 'Родственные души', level: 3, percent: 100 };
  };

  // Filter and sort computation
  const filteredCharacters = characters
    .filter(char => {
      const matchSearch = char.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          char.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          char.system_prompt.toLowerCase().includes(searchQuery.toLowerCase());
      const matchRole = roleFilter === 'all' || char.role.toLowerCase().includes(roleFilter.toLowerCase());
      return matchSearch && matchRole;
    })
    .sort((a, b) => {
      if (sortBy === 'alphabetical') {
        return a.name.localeCompare(b.name);
      }
      // Newest first by default
      return b.id.localeCompare(a.id);
    });

  const getRoleTags = (role: string) => {
    const lower = role.toLowerCase();
    if (lower.includes('инженер')) return ['Дерзкая', 'Технарь', 'Секреты'];
    if (lower.includes('детектив')) return ['Таинственный', 'Циник', 'Напарник'];
    if (lower.includes('художница') || lower.includes('эмпат')) return ['Романтичная', 'Теплая', 'Уют'];
    return ['Эмпатичный', 'ИИ-компаньон'];
  };

  return (
    <div 
      className="w-full h-full bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-y-auto overscroll-y-contain px-[12px] py-[16px] pb-28 scrollbar-thin touch-pan-y transition-colors duration-300"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="max-w-md mx-auto space-y-[16px]">
        
        {/* Page title section */}
        <div className="flex items-center justify-between border-b border-purple-300/10 pb-[12px]">
          <div>
            <h2 className="text-xl font-black tracking-wide font-display text-white">Галерея Компаньонов</h2>
            <p className="text-[10px] text-purple-300/60 uppercase tracking-widest font-mono">
              Найдите того, кто отзовется в вашей душе
            </p>
          </div>
          <button
            onClick={() => { setSelectedCharacter(null); setIsModalOpen(true); }}
            className="min-h-[44px] min-w-[44px] rounded-2xl bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] flex items-center justify-center hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-[#d946a8]/20 touch-manipulation"
            title="Создать нового компаньона"
          >
            <Plus className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Search & Filter bar */}
        <div className="space-y-[8px] bg-white/5 p-3 rounded-2xl border border-purple-300/5">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-purple-300/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по имени или ключевым словам..."
              className="w-full min-h-[44px] pl-9 pr-3 bg-black/30 border border-purple-300/10 focus:border-[#f472d0]/40 rounded-xl text-xs text-white focus:outline-none transition-colors touch-manipulation"
            />
          </div>

          <div className="flex items-center justify-between gap-[6px]">
            <div className="flex items-center gap-1">
              <Filter className="w-3 h-3 text-purple-300/50" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="min-h-[40px] bg-black/40 border border-purple-300/10 text-[10px] text-purple-300 px-2.5 py-1.5 rounded-lg focus:outline-none touch-manipulation"
              >
                <option value="all">Все роли</option>
                <option value="инженер">Инженеры</option>
                <option value="детектив">Детективы</option>
                <option value="эмпат">Эмпаты / Художники</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="min-h-[40px] bg-black/40 border border-purple-300/10 text-[10px] text-purple-300 px-2.5 py-1.5 rounded-lg focus:outline-none touch-manipulation"
            >
              <option value="newest">Новинки</option>
              <option value="alphabetical">А-Я по имени</option>
            </select>
          </div>
        </div>

        {/* Loading / Results display */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-[64px] space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-r-2 border-[#f472d0] border-solid" />
            <p className="text-[10px] font-mono text-purple-300/50 uppercase tracking-widest">
              Синхронизация каталога
            </p>
          </div>
        ) : filteredCharacters.length === 0 ? (
          <div className="text-center py-[48px] space-y-2 bg-white/5 rounded-3xl border border-purple-300/5 p-4">
            <p className="text-xs text-purple-300/50">Ни одного компаньона не найдено</p>
            <button
              onClick={() => { setSearchQuery(''); setRoleFilter('all'); }}
              className="min-h-[44px] px-3 text-[11px] text-[#f472d0] underline font-semibold touch-manipulation"
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[16px]">
            {filteredCharacters.map(char => {
              const rel = getRelationshipLevel(char.id);
              return (
                <div
                  key={char.id}
                  className="relative h-[340px] rounded-3xl overflow-hidden border border-purple-300/10 shadow-lg group hover:border-[#f472d0]/30 transition-all duration-300 touch-manipulation"
                >
                  {/* Companion background photo */}
                  <img
                    src={char.base_avatar_url}
                    alt={char.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1500ms]"
                    referrerPolicy="no-referrer"
                  />
                  {/* Ambient glass shade overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060112] via-black/30 to-transparent" />

                  {/* Status indicator tag */}
                  <div className="absolute top-[12px] left-[12px] flex items-center gap-1.5 px-2.5 py-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-full">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-[9px] text-emerald-400 font-bold font-mono tracking-wider">ONLINE</span>
                  </div>

                  {/* Edit actions on the card */}
                  <div className="absolute top-[12px] right-[12px] flex gap-[4px] z-10">
                    <button
                      onClick={() => { setSelectedCharacter(char); setIsModalOpen(true); }}
                      className="min-h-[44px] min-w-[44px] p-[8px] rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-white hover:bg-white/10 hover:border-[#f472d0]/40 active:scale-95 transition-all touch-manipulation flex items-center justify-center"
                      title="Редактировать поведение и голос"
                    >
                      <Edit3 className="w-4 h-4 text-purple-200" />
                    </button>
                  </div>

                  {/* Main card info bottom */}
                  <div className="absolute bottom-0 inset-x-0 p-[16px] space-y-[10px] bg-gradient-to-t from-[#05010c] via-[#05010c]/90 to-transparent pt-8">
                    
                    {/* Role tags */}
                    <div className="flex flex-wrap gap-[4px]">
                      <span className="text-[9px] px-[8px] py-[1.5px] rounded-full bg-purple-500/20 text-[#f472d0] border border-[#f472d0]/30 font-bold uppercase tracking-wider">
                        {char.role}
                      </span>
                      {getRoleTags(char.role).map((tag, i) => (
                        <span key={i} className="text-[9px] px-[8px] py-[1.5px] rounded-full bg-white/5 text-purple-300 border border-purple-300/10">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-[2px]">
                      <h3 className="text-base font-black text-white leading-tight font-display">
                        {char.name}
                      </h3>
                      <p className="text-[11px] text-purple-200/75 line-clamp-2 leading-relaxed font-light">
                        {char.system_prompt}
                      </p>
                    </div>

                    {/* Progress slider level indicator */}
                    <div className="space-y-1 border-t border-purple-300/5 pt-2">
                      <div className="flex justify-between items-center text-[9px] font-mono">
                        <span className="text-purple-300/60 uppercase">Отношения:</span>
                        <span className="text-[#f472d0] font-bold uppercase flex items-center gap-1">
                          <Heart className="w-2.5 h-2.5 fill-[#f472d0]" />
                          {rel.label}
                        </span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/5">
                        <div 
                          className="bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] h-full transition-all duration-500" 
                          style={{ width: `${rel.percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Start Chat Button */}
                    <div className="pt-1">
                      <button
                        onClick={() => onNavigateToChat(char.id)}
                        className="w-full min-h-[44px] bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] hover:opacity-95 active:scale-[0.98] rounded-xl flex items-center justify-center gap-[6px] text-xs font-bold text-white shadow-md shadow-[#d946a8]/10 touch-manipulation transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-white animate-pulse" />
                        Начать диалог
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CharacterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchData}
        character={selectedCharacter}
      />
    </div>
  );
}
