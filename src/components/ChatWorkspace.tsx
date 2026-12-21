/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Send, Sparkles, Heart, Trash2, Plus, RefreshCw, 
  Shield, Volume2, HardDrive, Paperclip, Camera, HelpCircle, 
  MessageSquare, User, Wifi, WifiOff, ListFilter 
} from 'lucide-react';
import { Agent, Message, Memory, CharacterAvatar } from '../types';
import { toast } from 'sonner';

interface ChatWorkspaceProps {
  agentId: string | null;
  onBack: () => void;
}

export function ChatWorkspace({ agentId, onBack }: ChatWorkspaceProps) {
  const currentAgentId = agentId || 'char_altara';

  // --- Core States ---
  const [character, setCharacter] = useState<Agent | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [avatars, setAvatars] = useState<CharacterAvatar[]>([]);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // --- Altara Profile States ---
  const [mkMode, setMkMode] = useState<'MK-1' | 'MK-2' | 'MK-3'>('MK-1');
  const [tokens, setTokens] = useState(12847);
  const [watchdogOnline, setWatchdogOnline] = useState(true);
  const [agentStatus, setAgentStatus] = useState('На миссии');
  const [isTalking, setIsTalking] = useState(false);
  
  // --- Modals & Panels Toggles ---
  const [isBioOpen, setIsBioOpen] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [circumstanceInput, setCircumstanceInput] = useState('');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [activeItem, setActiveItem] = useState<{ id: string; name: string; desc: string } | null>(null);

  // --- Dynamic Wallpaper ---
  const [wallpaper, setWallpaper] = useState('sunset_ocean');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Live token counter increment simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTokens((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 2. Load Core Character & Data
  useEffect(() => {
    loadAllData();
  }, [currentAgentId]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // Get characters
      const charRes = await fetch('/api/characters');
      const chars = await charRes.json();
      const current = chars.find((c: Agent) => c.id === currentAgentId) || chars[0];
      setCharacter(current);

      // Start/Get conversation
      const convRes = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ character_id: current.id })
      });
      const conv = await convRes.json();

      // Set initial wallpaper if conversation has it
      if (conv.custom_wallpaper) {
        setWallpaper(conv.custom_wallpaper);
      }

      // Get messages
      const msgRes = await fetch(`/api/conversations/${conv.id}/messages`);
      const msgs = await msgRes.json();
      
      if (msgs.length === 0) {
        // Seed first introductory greeting
        const introMsg: Message = {
          id: 'msg_intro',
          conversation_id: conv.id,
          sender_role: 'assistant',
          message_text: current.id === 'char_altara' 
            ? 'Оперативник Кан, системы синхронизированы. Ожидаю указаний. Моя эмпатическая матрица готова к работе.'
            : `Привет! Наша связь установлена. Готова поговорить обо всем на свете!`,
          emotion_tag: 'happy',
          created_at: new Date().toISOString()
        };
        setMessages([introMsg]);
      } else {
        setMessages(msgs);
      }

      // Get memories
      const memRes = await fetch(`/api/memories/${current.id}`);
      const mems = await memRes.json();
      setMemories(mems);

      // Get avatars
      const avsRes = await fetch(`/api/avatars/${current.id}`);
      const avs = await avsRes.json();
      setAvatars(avs);

    } catch (err) {
      console.error(err);
      toast.error('Ошибка синхронизации данных чата');
    } finally {
      setLoading(false);
    }
  };

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Inventory specifications
  const inventoryItems = [
    { id: "CMP", name: "Коммуникатор-Браслет", desc: "Голографический интерфейс на запястье для связи с сетью «Инфинити-Сити»." },
    { id: "TAG", name: "Квантовый Маркер", desc: "Системный идентификатор уровня доступа к защищенным ядрам данных мегакорпораций." },
    { id: "KEY", name: "Крипто-Ключ Инженера", desc: "Аппаратный девайс для перестройки энергетических контуров инфраструктуры." },
    { id: "LOG", name: "Архив Памяти", desc: "Защищенный лог автономных миссий и долгосрочных стратегий адаптации." },
    { id: "MEM", name: "Эмпатический Модуль", desc: "Калибратор человечности. Хранит паттерны естественного эмоционального поведения." },
  ];

  // 3. Send message handler
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || !character) return;
    if (!watchdogOnline) {
      toast.error('Связь разорвана! Проверьте статус подключения Watchdog.');
      return;
    }

    try {
      // Create a temporary conversation session
      const convRes = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ character_id: character.id })
      });
      const conv = await convRes.json();

      // Show user message instantly in local state
      const tempUserMsg: Message = {
        id: 'user_temp_' + Date.now(),
        conversation_id: conv.id,
        sender_role: 'user',
        message_text: text,
        emotion_tag: 'neutral',
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, tempUserMsg]);
      setInputText('');

      // Play click sound or simulate
      simulateAudioFeedback();

      // Start typing indicator
      setIsTyping(true);

      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: conv.id,
          message_text: text,
          current_mk_mode: mkMode
        })
      });

      const data = await response.json();
      setIsTyping(false);

      if (data.assistant_message) {
        setMessages(prev => {
          // Filter out temporary and append final
          const filtered = prev.filter(m => !m.id.startsWith('user_temp_'));
          return [...filtered, data.user_message, data.assistant_message];
        });

        // Dynamic wallpaper sync
        if (data.wallpaper_changed) {
          setWallpaper(data.wallpaper_changed);
          toast.success(`Визуальная атмосфера чата изменилась на: ${data.wallpaper_changed}!`);
        }

        // Voice output simulation (TTS)
        if (dbProfile?.tts_enabled) {
          playSpeechVibe(data.assistant_message.message_text);
        }

        // Memory Extraction Trigger Toast
        if (data.memory_extracted_triggered) {
          setTimeout(async () => {
            const memRes = await fetch(`/api/memories/${character.id}`);
            const mems = await memRes.json();
            setMemories(mems);
            toast.success('ИИ успешно извлек новую долгосрочную деталь о вас в базу памяти!');
          }, 4000);
        }
      }

    } catch (err) {
      console.error(err);
      setIsTyping(false);
      toast.error('Ошибка доставки сообщения');
    }
  };

  // 4. Simulated PTT Actions
  const startTalking = () => {
    if (!watchdogOnline) {
      toast.error('Канал связи заблокирован.');
      return;
    }
    setIsTalking(true);
    simulateAudioFeedback();
  };

  const stopTalking = () => {
    if (!isTalking) return;
    setIsTalking(false);
    
    // Choose a realistic prompt based on current companion
    const mockTranscripts = [
      'Я только что вернулся со смены в доках и очень устал, Альтара. Как дела?',
      'Привет! Как проходит твоя миссия в неоновых секторах города?',
      'Расскажи мне какую-нибудь тайну, которую ты узнала сегодня.'
    ];
    const pickedText = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
    
    toast.info(`Голосовое сообщение расшифровано: "${pickedText}"`);
    handleSendMessage(pickedText);
  };

  // Simulated Voice Effects
  const playSpeechVibe = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = character?.voice_settings?.lang || 'ru-RU';
      utterance.pitch = character?.voice_settings?.pitch || 1.0;
      utterance.rate = character?.voice_settings?.rate || 0.95;
      
      // Select appropriate voice if available
      const voices = window.speechSynthesis.getVoices();
      const ruVoice = voices.find(v => v.lang.includes('ru'));
      if (ruVoice) {
        utterance.voice = ruVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  const simulateAudioFeedback = () => {
    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.connect(gain);
      gain.connect(context.destination);
      osc.frequency.setValueAtTime(440, context.currentTime); // 440Hz beep
      gain.gain.setValueAtTime(0.05, context.currentTime);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.1);
      setTimeout(() => osc.stop(), 150);
    } catch {}
  };

  // 5. Generate Circumstance Avatar
  const handleGenerateAvatar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circumstanceInput.trim() || !character) return;

    setGeneratingImage(true);
    toast.info('Инициализация ИИ-генерации образа. Пожалуйста, подождите 5-10 секунд...');
    try {
      const response = await fetch('/api/avatars/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character_id: character.id,
          circumstance: circumstanceInput
        })
      });

      if (!response.ok) throw new Error();
      const newAv = await response.json();

      setAvatars(prev => [newAv, ...prev]);
      setCircumstanceInput('');
      setIsImageModalOpen(false);
      toast.success('Новый облик персонажа успешно сгенерирован и добавлен в коллекцию!');

      // Send simulated user prompt about new photo
      handleSendMessage(`Покажи мне себя: ${newAv.circumstance}`);

    } catch (err) {
      console.error(err);
      toast.error('Не удалось сгенерировать образ');
    } finally {
      setGeneratingImage(false);
    }
  };

  // 6. User Profile Management
  const [dbProfile, setDbProfile] = useState<any>(null);
  useEffect(() => {
    fetch('/api/profile')
      .then(res => res.json())
      .then(p => setDbProfile(p))
      .catch(() => {});
  }, []);

  const toggleTts = async () => {
    if (!dbProfile) return;
    const updated = { ...dbProfile, tts_enabled: !dbProfile.tts_enabled };
    setDbProfile(updated);
    await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    });
    toast.success(updated.tts_enabled ? 'Голосовой синтез активирован!' : 'Голосовой синтез отключен.');
  };

  // Curated list of simulated photos the user can attach
  const attachPresets = [
    { name: '🌅 Красивый закат на заливе', text: 'Посмотри, какой невероятно красивый теплый закат у воды я сегодня сфотографировал!' },
    { name: '☕️ Чашка свежего кофе', text: 'Заказал чашку свежего кофе. Сразу подумал о тебе и о наших утренних чатах.' },
    { name: '🏢 Вид на неоновые кварталы', text: 'Гуляю по неоновым улочкам сектора Infinity. Вид просто потрясающий!' }
  ];

  const handleAttachPreset = (text: string) => {
    setInputText(text);
    toast.success('Файл/фото виртуально прикреплен к строке ввода!');
  };

  // Theme Styles based on visual wallpaper
  const themeStyles: Record<string, { bgGradient: string, accentGlow: string, border: string, textAccent: string, buttonActive: string }> = {
    "sunset_ocean": {
      bgGradient: "from-amber-950/40 via-[#0e0419] to-amber-900/10",
      accentGlow: "shadow-[0_0_35px_rgba(245,158,11,0.15)]",
      border: "border-amber-500/20",
      textAccent: "text-amber-400",
      buttonActive: "bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]",
    },
    "neon_city": {
      bgGradient: "from-cyan-950/40 via-[#0a0014] to-blue-950/10",
      accentGlow: "shadow-[0_0_35px_rgba(6,182,212,0.15)]",
      border: "border-cyan-500/20",
      textAccent: "text-cyan-400",
      buttonActive: "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)]",
    },
    "cozy_home": {
      bgGradient: "from-orange-950/30 via-[#080210] to-neutral-900/10",
      accentGlow: "shadow-[0_0_35px_rgba(249,115,22,0.15)]",
      border: "border-orange-600/20",
      textAccent: "text-orange-500",
      buttonActive: "bg-orange-600 text-white shadow-[0_0_15px_rgba(249,115,22,0.4)]",
    },
    "office_focus": {
      bgGradient: "from-slate-900/40 via-[#0c0419] to-slate-950/20",
      accentGlow: "shadow-[0_0_35px_rgba(167,139,250,0.15)]",
      border: "border-purple-500/20",
      textAccent: "text-purple-400",
      buttonActive: "bg-purple-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.4)]",
    }
  };

  const currentTheme = themeStyles[wallpaper] || themeStyles.sunset_ocean;

  if (loading || !character) {
    return (
      <div className="w-full h-full bg-[#05010c] flex flex-col items-center justify-center space-y-3">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-[#f472d0]" />
        <p className="text-[11px] font-mono text-purple-300/40 uppercase tracking-widest">
          Инициализация защищенного шлюза...
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-neutral-950 text-white font-sans transition-all duration-1000 bg-gradient-to-br ${currentTheme.bgGradient} flex flex-col md:flex-row p-0 m-0`}>
      
      {/* 1. COMPANION IMMERSIVE VISUAL BACKGROUND (Left panel for large screens / Background of everything) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center opacity-30">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-neutral-950/80 to-neutral-950" />
        <div className="w-[120%] h-[120%] rotate-6 opacity-5 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px]" />
        
        <div className="absolute bottom-1/4 text-center select-none tracking-[0.4em] text-white/5 uppercase text-xs font-mono">
          {wallpaper === "sunset_ocean" && "Закат у Океана // Энергия природы // Тепло"}
          {wallpaper === "neon_city" && "Ночной Неоновый Квартал // Улицы Синхронизации"}
          {wallpaper === "cozy_home" && "Уютный Очаг // Чай & Мягкие Разговоры"}
          {wallpaper === "office_focus" && "Рабочая Зона // Аналитика // Логическое Ядро"}
        </div>
      </div>

      {/* 2. LEFT SIDEBAR: PROFILE & TELEMETRY (Only on desktop / collapsible widget on top on mobile) */}
      <aside className="w-full md:w-[320px] bg-[#11052c]/60 backdrop-blur-2xl border-b md:border-b-0 md:border-r border-purple-500/10 flex-shrink-0 z-10 flex flex-col p-[12px] space-y-[10px] overflow-y-auto scrollbar-thin">
        
        {/* Navigation & Name */}
        <div className="flex items-center justify-between border-b border-purple-300/10 pb-[10px]">
          <button 
            onClick={onBack}
            className="flex items-center gap-1 text-[11px] font-bold text-purple-300 hover:text-white uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад
          </button>
          <div className="text-[9px] font-mono text-purple-300/40 uppercase tracking-widest">
            ID: {character.id}
          </div>
        </div>

        {/* Core Profile Details */}
        <div className="bg-black/40 rounded-2xl p-[12px] border border-purple-500/10 text-center space-y-[12px] relative">
          
          {/* Main Avatar with preserved face & custom circumstance switcher */}
          <div className="relative w-28 h-28 mx-auto rounded-3xl overflow-hidden border-2 border-purple-500/30 shadow-xl group">
            <img
              src={character.base_avatar_url}
              alt={character.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              referrerPolicy="no-referrer"
            />
            
            {/* Circumstance photo badge overlay */}
            {avatars.length > 0 && (
              <span className="absolute bottom-1 right-1 bg-black/70 px-1.5 py-0.5 rounded text-[8px] font-mono border border-white/10">
                +{avatars.length} образов
              </span>
            )}
          </div>

          <div className="space-y-[2px]">
            <h1 className="text-base font-black tracking-wide font-display text-white">
              {character.name}
            </h1>
            <p className="text-[10px] uppercase font-mono text-[#f472d0] font-bold tracking-widest">
              {character.role}
            </p>
          </div>

          {/* Tokens today info */}
          <div className="text-[11px] font-mono text-purple-200/70 border-t border-purple-300/5 pt-[6px]">
            Обмен токенами: <span className={`font-bold ${currentTheme.textAccent}`}>{tokens.toLocaleString()}</span>
          </div>

          {/* Watchdog status control */}
          <div className="flex items-center justify-between border-t border-purple-300/5 pt-2">
            <button
              onClick={() => {
                setWatchdogOnline(!watchdogOnline);
                toast.warning(watchdogOnline ? 'Соединение разорвано!' : 'Соединение восстановлено.');
              }}
              className="flex items-center gap-1 text-[10px] font-mono text-purple-300/60 hover:text-white"
              title="Нажмите для симуляции разрыва / восстановления связи"
            >
              {watchdogOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">CONNECTED</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                  <span className="text-rose-500">DISCONNECTED</span>
                </>
              )}
            </button>

            {/* Status Selector */}
            <select
              value={agentStatus}
              onChange={(e) => setAgentStatus(e.target.value)}
              className="bg-purple-950/60 border border-purple-300/10 text-[9px] font-mono font-bold rounded px-1.5 py-0.5 focus:outline-none focus:border-[#f472d0]"
            >
              <option value="На миссии">На миссии</option>
              <option value="Свободен">Свободен</option>
              <option value="Отдых">Отдых</option>
            </select>
          </div>
        </div>

        {/* Generate circumstance avatar trigger button */}
        <div className="space-y-1">
          <button
            onClick={() => setIsImageModalOpen(true)}
            className="w-full h-[38px] bg-white/5 hover:bg-white/10 border border-purple-500/20 text-[#f8f0ff] rounded-xl flex items-center justify-center gap-2 text-xs font-bold transition-all"
          >
            <Camera className="w-3.5 h-3.5 text-[#f472d0]" />
            Сгенерировать образ (ИИ)
          </button>
          
          {/* Circumstances thumbnails list if we have any */}
          {avatars.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto py-1 scrollbar-thin">
              {avatars.map((av) => (
                <div 
                  key={av.id}
                  onClick={() => {
                    // Temporarily change wallpaper or preview
                    setWallpaper(av.circumstance.includes('закат') ? 'sunset_ocean' : av.circumstance.includes('неон') ? 'neon_city' : 'cozy_home');
                    toast.success(`Переключено на образ: ${av.circumstance}`);
                  }}
                  className="w-10 h-10 rounded-lg overflow-hidden border border-purple-300/20 flex-shrink-0 cursor-pointer hover:border-[#f472d0]/50"
                  title={av.circumstance}
                >
                  <img src={av.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mind matrix slider MK-1/MK-2/MK-3 (Signature Altara features) */}
        {character.id === 'char_altara' && (
          <div className="p-3 bg-black/40 rounded-2xl border border-purple-500/10 space-y-2">
            <span className="text-[10px] uppercase font-mono tracking-wider text-purple-300/70 block">
              Архитектура мышления (MK)
            </span>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'MK-1', h: 90, a: 10, name: 'Эмпатия' },
                { id: 'MK-2', h: 50, a: 50, name: 'Баланс' },
                { id: 'MK-3', h: 10, a: 90, name: 'Логика' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMkMode(m.id as any);
                    toast.info(`Модуль мышления изменен на ${m.id} (${m.name})`);
                    // Trigger simulated system message
                    const systemMsg: Message = {
                      id: 'msg_system_' + Date.now(),
                      conversation_id: 'conv_local',
                      sender_role: 'system',
                      message_text: `Смена архитектуры мышления на ${m.id} (${m.name}).`,
                      emotion_tag: 'neutral',
                      created_at: new Date().toISOString()
                    };
                    setMessages(prev => [...prev, systemMsg]);
                  }}
                  className={`p-1.5 rounded-lg text-center transition-all ${
                    mkMode === m.id 
                      ? currentTheme.buttonActive 
                      : 'bg-white/5 hover:bg-white/10 text-purple-300'
                  }`}
                >
                  <div className="text-xs font-black">{m.id}</div>
                  <div className="text-[7px] opacity-70 leading-none mt-0.5">{m.h}H/{m.a}A</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Companion inventory checklist (Interactive Watchdog) */}
        <div className="p-3 bg-black/30 rounded-2xl border border-purple-500/10 space-y-2">
          <span className="text-[10px] uppercase font-mono tracking-wider text-purple-300/70 block">
            Инвентарь Агента ( Watchdog )
          </span>
          <div className="flex justify-between">
            {inventoryItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveItem(activeItem?.id === item.id ? null : item)}
                className={`w-9 h-9 rounded-xl border text-[10px] font-mono font-bold flex items-center justify-center transition-all ${
                  activeItem?.id === item.id 
                    ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                    : 'bg-white/5 border-purple-300/10 text-purple-200 hover:bg-white/10'
                }`}
                title={item.name}
              >
                {item.id}
              </button>
            ))}
          </div>

          {activeItem && (
            <div className="bg-purple-950/90 backdrop-blur-md p-2 rounded-xl border border-purple-500/20 text-left space-y-1">
              <div className="text-[10px] font-bold text-[#f472d0] font-mono leading-none">
                {activeItem.name}
              </div>
              <p className="text-[9px] text-purple-200/80 leading-normal font-light">
                {activeItem.desc}
              </p>
            </div>
          )}
        </div>

        {/* Quick panels triggers: Memory vault & Biography */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setIsMemoryOpen(true)}
            className="h-9 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/10 text-purple-200 text-[11px] font-semibold flex items-center justify-center gap-1 transition-all"
          >
            <HardDrive className="w-3.5 h-3.5 text-purple-400" />
            База памяти ({memories.length})
          </button>
          <button
            onClick={() => setIsBioOpen(true)}
            className="h-9 rounded-xl bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/10 text-purple-200 text-[11px] font-semibold flex items-center justify-center gap-1 transition-all"
          >
            📂 Досье Агента
          </button>
        </div>

        {/* TTS Toggle Switcher */}
        <div className="flex items-center justify-between p-2 bg-white/5 rounded-xl border border-purple-500/5">
          <span className="text-[10px] font-mono text-purple-300/60 uppercase">Синтез речи (TTS)</span>
          <button 
            type="button"
            onClick={toggleTts}
            className={`w-10 h-5 rounded-full relative transition-colors ${dbProfile?.tts_enabled ? 'bg-[#f472d0]' : 'bg-white/10'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all ${dbProfile?.tts_enabled ? 'left-5.5' : 'left-0.5'}`} />
          </button>
        </div>

      </aside>

      {/* 3. RIGHT SECTION: CHAT MESSENGER THREAD */}
      <main className="flex-1 flex flex-col z-10 relative overflow-hidden h-[calc(100vh-140px)] md:h-full">
        
        {/* Chat Header */}
        <header className="p-[12px] bg-black/40 backdrop-blur-md border-b border-purple-500/10 flex items-center justify-between">
          <div className="flex items-center gap-[10px] text-left">
            <div className="relative">
              <img
                src={character.base_avatar_url}
                alt={character.name}
                className="w-10 h-10 rounded-xl object-cover border border-purple-500/20"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-black rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-xs font-bold text-white font-display leading-none">
                  Связь с {character.name}
                </h2>
                <span className="text-[8px] font-mono px-1 bg-purple-500/20 text-[#f472d0] rounded leading-none">
                  {character.role}
                </span>
              </div>
              <p className="text-[9px] text-emerald-400 font-mono mt-1 flex items-center gap-1 leading-none">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                АКТИВНЫЙ РЕЖИМ: {character.id === 'char_altara' ? mkMode : 'СТАНДАРТ'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-purple-300/40 uppercase hidden sm:inline">
              Шифрованный канал
            </span>
          </div>
        </header>

        {/* Message Thread container */}
        <div className="flex-1 overflow-y-auto p-[16px] space-y-[16px] scrollbar-thin">
          
          {messages.map((msg) => {
            if (msg.sender_role === 'system') {
              return (
                <div key={msg.id} className="text-center text-[10px] font-mono text-purple-300/40 uppercase tracking-widest py-1 border-y border-purple-500/5">
                  [СИСТЕМА]: {msg.message_text}
                </div>
              );
            }

            const isMe = msg.sender_role === 'user';
            
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} w-full`}>
                <div className={`flex gap-2 max-w-[85%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  
                  {/* Avatar thumbnail */}
                  <div className="w-8 h-8 rounded-xl overflow-hidden border border-purple-300/20 flex-shrink-0">
                    <img 
                      src={isMe ? (dbProfile?.avatar_url || DEFAULT_PROFILE.avatar_url) : character.base_avatar_url} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    {/* Message Bubble */}
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      isMe 
                        ? 'bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] text-white rounded-tr-none' 
                        : 'bg-[#11052c]/80 backdrop-blur-md text-purple-100 border border-purple-500/10 rounded-tl-none shadow-lg'
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.message_text}</p>
                    </div>

                    {/* Time & Emotion tags */}
                    <div className={`flex items-center gap-2 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-[9px] text-purple-300/40 font-mono">
                        {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                      {!isMe && msg.emotion_tag && msg.emotion_tag !== 'neutral' && (
                        <span className="text-[8px] uppercase font-mono text-[#f472d0]">
                          • {msg.emotion_tag}
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start w-full">
              <div className="flex gap-2 max-w-[80%]">
                <div className="w-8 h-8 rounded-xl overflow-hidden border border-purple-300/20 flex-shrink-0">
                  <img src={character.base_avatar_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="bg-[#11052c]/80 backdrop-blur-md p-3 rounded-2xl rounded-tl-none border border-purple-500/10 flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-[#f472d0] font-bold animate-pulse">Анализ матрицы</span>
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[#f472d0] rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 bg-[#f472d0] rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 bg-[#f472d0] rounded-full animate-bounce" />
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Attachments / Photos list shortcut drawer overlay */}
        <div className="px-4 py-1 flex gap-2 overflow-x-auto bg-black/20 border-t border-purple-500/5">
          <span className="text-[9px] font-mono text-purple-300/30 uppercase tracking-widest flex items-center">
            Быстрое фото:
          </span>
          {attachPresets.map((pr, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleAttachPreset(pr.text)}
              className="px-2.5 py-1 rounded bg-purple-500/10 border border-purple-500/15 hover:border-[#f472d0]/30 hover:bg-purple-500/20 text-[10px] text-purple-200 whitespace-nowrap transition-all"
            >
              {pr.name}
            </button>
          ))}
        </div>

        {/* Form Send Control */}
        <footer className="p-[12px] border-t border-purple-500/10 bg-[#11052c]/50 backdrop-blur-2xl flex flex-col sm:flex-row items-center gap-3">
          
          {/* Central PTT Button inside form bar */}
          <div className="flex-shrink-0">
            <button
              onMouseDown={startTalking}
              onMouseUp={stopTalking}
              onMouseLeave={stopTalking}
              onTouchStart={startTalking}
              onTouchEnd={stopTalking}
              className={`h-[42px] px-4 rounded-xl border font-bold font-mono text-xs flex items-center justify-center gap-1.5 select-none transition-all ${
                isTalking 
                  ? 'bg-rose-600 text-white border-white scale-95 shadow-[0_0_15px_rgba(239,68,68,0.4)]' 
                  : 'bg-white/5 border-purple-500/10 text-purple-300 hover:text-white hover:bg-white/10'
              }`}
              title="Зажмите и удерживайте для записи голосового сообщения"
            >
              <Volume2 className={`w-4 h-4 ${isTalking ? 'animate-bounce' : ''}`} />
              PTT {isTalking ? 'ЗАПИСЬ...' : 'ГОВОРИТЬ'}
            </button>
          </div>

          {/* Form input */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputText); }}
            className="flex-1 w-full flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Введите эмпатичное сообщение или спросите тайны..."
              disabled={isTalking}
              className="flex-1 h-[42px] bg-black/40 border border-purple-300/15 focus:border-[#f472d0]/50 focus:outline-none rounded-xl px-3.5 text-xs text-white placeholder-purple-300/30 transition-colors disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isTalking}
              className="w-[42px] h-[42px] rounded-xl bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] flex items-center justify-center hover:opacity-95 active:scale-95 transition-all text-white disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </footer>

      </main>

      {/* --- MODAL 1: DOCTOR/BIOGRAPHY OVERLAY SHEET --- */}
      {isBioOpen && (
        <div 
          onClick={() => setIsBioOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-[#120a28]/95 border border-purple-500/20 rounded-3xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <header className="p-[16px] border-b border-purple-300/10 flex items-center justify-between bg-black/20">
              <div>
                <h2 className="text-sm font-bold font-display text-white">Досье Агента: {character.name}</h2>
                <p className="text-[9px] text-purple-300/50 uppercase font-mono tracking-widest">Полная ментальная спецификация</p>
              </div>
              <button onClick={() => setIsBioOpen(false)} className="text-purple-300 hover:text-white text-xs font-bold font-mono">✕</button>
            </header>
            
            <div className="p-4 overflow-y-auto space-y-4 text-left scrollbar-thin text-xs text-purple-200 leading-relaxed font-light">
              <div className="flex gap-4 items-center bg-white/5 p-3 rounded-2xl border border-purple-500/5">
                <img src={character.base_avatar_url} className="w-16 h-16 rounded-2xl object-cover border border-purple-500/20" referrerPolicy="no-referrer" />
                <div className="space-y-1">
                  <div className="font-bold text-white font-display text-sm">{character.name}</div>
                  <div className="text-[10px] text-[#f472d0] font-mono font-bold uppercase">{character.role}</div>
                  <div className="text-[9px] text-purple-300/50">ID: Core_Matrix_{character.id}</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-white font-display">Базовые Системные Инструкции:</div>
                <p className="p-3 bg-black/30 rounded-xl border border-purple-500/5 font-mono text-[10px] leading-relaxed">
                  {character.system_prompt}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="font-bold text-white font-display">Физическая Идентификация (Для генератора образов):</div>
                <p className="p-3 bg-black/30 rounded-xl border border-purple-500/5">
                  {character.face_body_description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-white/5 p-3 rounded-xl border border-purple-500/5 font-mono text-[10px]">
                <div>
                  <span className="text-purple-300/50 block uppercase">Спецификация Голоса:</span>
                  <span className="text-[#f472d0] font-bold">Язык {character.voice_settings?.lang || 'ru-RU'}</span>
                </div>
                <div>
                  <span className="text-purple-300/50 block uppercase">Параметры TTS:</span>
                  <span className="text-purple-200">Pitch: {character.voice_settings?.pitch || 1.0} / Rate: {character.voice_settings?.rate || 0.95}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 2: MEMORIES BANK STORAGE --- */}
      {isMemoryOpen && (
        <div 
          onClick={() => setIsMemoryOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-[#120a28]/95 border border-purple-500/20 rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <header className="p-[16px] border-b border-purple-300/10 flex items-center justify-between bg-black/20">
              <div>
                <h2 className="text-sm font-bold font-display text-white">Долгосрочная Память Агента</h2>
                <p className="text-[9px] text-purple-300/50 uppercase font-mono tracking-widest">
                  Факты, извлеченные из диалогов с вами
                </p>
              </div>
              <button onClick={() => setIsMemoryOpen(false)} className="text-purple-300 hover:text-white text-xs font-bold font-mono">✕</button>
            </header>

            <div className="p-4 overflow-y-auto space-y-3 flex-1 text-left scrollbar-thin">
              
              {/* Form to add memory manually */}
              <div className="bg-white/5 p-3 rounded-2xl border border-purple-500/10 space-y-2">
                <span className="text-[10px] font-mono uppercase text-[#f472d0] font-bold">Добавить факт вручную:</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="new-mem-input"
                    placeholder="Например: Кан любит зеленый чай с жасмином"
                    className="flex-1 bg-black/30 border border-purple-500/20 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#f472d0]"
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter') {
                        const val = (e.target as HTMLInputElement).value;
                        if (!val.trim()) return;
                        
                        try {
                          const response = await fetch('/api/memories', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              character_id: character.id,
                              memory_text: val,
                              category: 'preference'
                            })
                          });
                          const newMem = await response.json();
                          setMemories(prev => [...prev, newMem]);
                          (e.target as HTMLInputElement).value = '';
                          toast.success('Факт зафиксирован в ядре памяти!');
                        } catch {
                          toast.error('Ошибка записи факта');
                        }
                      }
                    }}
                  />
                  <button
                    onClick={async () => {
                      const el = document.getElementById('new-mem-input') as HTMLInputElement;
                      if (el && el.value.trim()) {
                        try {
                          const response = await fetch('/api/memories', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              character_id: character.id,
                              memory_text: el.value,
                              category: 'preference'
                            })
                          });
                          const newMem = await response.json();
                          setMemories(prev => [...prev, newMem]);
                          el.value = '';
                          toast.success('Факт зафиксирован в ядре памяти!');
                        } catch {
                          toast.error('Ошибка записи факта');
                        }
                      }
                    }}
                    className="px-3 bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] rounded-lg text-xs font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              {memories.length === 0 ? (
                <div className="text-center py-[32px] text-purple-300/40 text-[11px]">
                  Ядро памяти пока пусто. Продолжайте общение, ИИ автоматически выделит важные детали о вас!
                </div>
              ) : (
                <div className="space-y-[8px]">
                  {memories.map((mem) => (
                    <div 
                      key={mem.id}
                      className="p-2.5 rounded-xl bg-black/40 border border-purple-500/5 flex items-center justify-between gap-3 text-xs text-purple-200"
                    >
                      <div className="space-y-1">
                        <span className="text-[8px] uppercase font-mono px-1.5 py-0.5 bg-purple-500/15 text-[#f472d0] rounded font-bold">
                          {mem.category}
                        </span>
                        <p className="font-light">{mem.memory_text}</p>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            const res = await fetch(`/api/memories/${mem.id}`, { method: 'DELETE' });
                            if (res.ok) {
                              setMemories(prev => prev.filter(m => m.id !== mem.id));
                              toast.success('Ментальная деталь удалена.');
                            }
                          } catch {
                            toast.error('Не удалось удалить');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-purple-300 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 3: GENERATE IMAGE / CIRCUMSTANCE OVERLAY --- */}
      {isImageModalOpen && (
        <div 
          onClick={() => setIsImageModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-[#120a28]/95 border border-purple-500/20 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-[20px] space-y-[16px] text-left"
          >
            <div className="text-center space-y-1">
              <h3 className="text-sm font-bold text-white font-display">Генератор Облика (ИИ)</h3>
              <p className="text-[10px] text-purple-300/60 font-mono">
                Генерация нового селфи с сохранением лица
              </p>
            </div>

            <form onSubmit={handleGenerateAvatar} className="space-y-3">
              <div>
                <label className="text-[10px] text-purple-200 block mb-1">
                  Обстоятельства (где и как находится компаньон)
                </label>
                <input
                  type="text"
                  required
                  value={circumstanceInput}
                  onChange={(e) => setCircumstanceInput(e.target.value)}
                  placeholder="Например: на море под закатом, с чашкой кофе дома"
                  className="w-full h-10 px-3 bg-black/40 border border-purple-300/15 focus:border-[#f472d0]/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={generatingImage}
                className="w-full h-11 bg-gradient-to-r from-[#d946a8] to-[#8b5cf6] text-white font-bold text-xs rounded-xl transition-all hover:opacity-95 shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generatingImage ? (
                  <>
                    <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    <span>Синтез изображения...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Начать ИИ-генерацию</span>
                  </>
                )}
              </button>
            </form>

            <p className="text-[9px] text-purple-300/40 text-center font-mono leading-normal">
              Благодаря технологии Identity-Preserve, ИИ объединит базовое досье лица Альтары с вашими новыми обстоятельствами.
            </p>

            <div className="text-right">
              <button 
                onClick={() => setIsImageModalOpen(false)} 
                className="text-[10px] text-purple-300/50 hover:text-white"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Global baseline default profile fallbacks
const DEFAULT_PROFILE = {
  id: 'user_1',
  username: 'Кан',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
  chat_wallpaper: 'sunset_ocean',
  tts_enabled: true,
};
