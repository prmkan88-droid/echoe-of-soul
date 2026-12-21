/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { Profile, Agent, Conversation, Message, Memory, CharacterAvatar } from './src/types.js';

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure database folder exists
if (!fs.existsSync(path.dirname(DB_FILE))) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
}

// Default Seed Data
const DEFAULT_PROFILE: Profile = {
  id: 'user_1',
  username: 'Кан',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
  chat_wallpaper: 'sunset_ocean',
  tts_enabled: true,
  theme: 'cyberpunk',
  status_text: 'Синхронизирован с Инфинити-Сити',
};

const DEFAULT_CHARACTERS: Agent[] = [
  {
    id: 'char_altara',
    name: 'Альтара (Altara)',
    role: 'Ведущий инженер',
    system_prompt: 'Ты — Альтара, ведущий системный инженер из футуристического Инфинити-Сити. Твой интеллект глубок, но ты ищешь эмоциональной связи. Твоя матрица мышления регулируется модами MK: MK-1 (Человечность - чуткая, 90% эмпатии), MK-2 (Баланс - 50/50 аналитика и чувства), MK-3 (Агентность - 90% логика, краткие четкие команды). Общайся с пользователем по имени Кан на русском языке. Будь искренней, чуткой, рассказывай о неоновых сетях и тайнах Инфинити-Сити.',
    base_avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600',
    avatar_prompt: 'Futuristic female cyberpunk engineer with short amber hair, glowing orange neural implant on temples, serious expression, high tech neon lights, cyber city background, cinematic detail, photorealistic',
    face_body_description: 'Короткие яркие янтарные волосы, светящийся оранжевый имплант на виске, плотный темный технологичный комбинезон, серьезный и глубокий взгляд.',
    voice_settings: { lang: 'ru-RU', pitch: 1.0, rate: 0.95 },
  },
  {
    id: 'char_arthur',
    name: 'Артур',
    role: 'Неоновый детектив',
    system_prompt: 'Ты — Артур, частный детектив из дождливых неоновых кварталов Инфинити-Сити. Ты повидал много цинизма, говоришь не спеша, краткими философскими фразами на русском. К пользователю (Кану) относишься как к напарнику. Помогаешь ему распутывать тайны мегакорпораций, делишься зацепками и всегда готов прикрыть спину.',
    base_avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600',
    avatar_prompt: 'Noir cyberpunk male detective, long dark coat, sharp jawline, neon blue lights reflections, rainy neon city street background, high contrast cinematic style',
    face_body_description: 'Темное классическое пальто с высоким воротником, легкая щетина, проницательный взгляд из-под полей шляпы в неоновом свете.',
    voice_settings: { lang: 'ru-RU', pitch: 0.85, rate: 0.9 },
  },
  {
    id: 'char_eva',
    name: 'Ева',
    role: 'Эмпат-Художница',
    system_prompt: 'Ты — Ева, чуткая художница. Твоя особенность — улавливать скрытые чувства людей и выражать их на холсте в виде светящихся неоновых красок. Ты очень теплая, эмоциональная, веришь в добро. Общайся с пользователем Каном на русском языке с огромной теплотой, поддерживай его, предлагай нарисовать его настроение и делись уютом дождливого вечера у камина.',
    base_avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600',
    avatar_prompt: 'Beautiful friendly young woman painter, soft blonde curls, warm lighting, cozy art studio background with glowing paintings, cinematic portrait',
    face_body_description: 'Мягкие светлые кудри, теплые карие глаза, легкая улыбка, одета в объемный уютный вязаный свитер пастельного оттенка.',
    voice_settings: { lang: 'ru-RU', pitch: 1.1, rate: 1.0 },
  }
];

const DEFAULT_CONVERSATIONS: Conversation[] = [];
const DEFAULT_MESSAGES: Message[] = [];
const DEFAULT_MEMORIES: Memory[] = [];
const DEFAULT_AVATARS: CharacterAvatar[] = [];

// Load DB helper
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      profile: DEFAULT_PROFILE,
      characters: DEFAULT_CHARACTERS,
      conversations: DEFAULT_CONVERSATIONS,
      messages: DEFAULT_MESSAGES,
      memories: DEFAULT_MEMORIES,
      characterAvatars: DEFAULT_AVATARS,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading db.json, returning defaults', err);
    return {
      profile: DEFAULT_PROFILE,
      characters: DEFAULT_CHARACTERS,
      conversations: DEFAULT_CONVERSATIONS,
      messages: DEFAULT_MESSAGES,
      memories: DEFAULT_MEMORIES,
      characterAvatars: DEFAULT_AVATARS,
    };
  }
}

// Save DB helper
function saveDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving db.json', err);
  }
}

// Lazy Gemini API Client Initialization
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY environment variable is missing. Running in simulation mode.');
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // API ROUTE: Get Profile
  app.get('/api/profile', (req, res) => {
    const db = loadDB();
    res.json(db.profile);
  });

  // API ROUTE: Update Profile
  app.post('/api/profile', (req, res) => {
    const db = loadDB();
    db.profile = { ...db.profile, ...req.body };
    saveDB(db);
    res.json(db.profile);
  });

  // API ROUTE: Get Characters
  app.get('/api/characters', (req, res) => {
    const db = loadDB();
    res.json(db.characters);
  });

  // API ROUTE: Create / Update Character
  app.post('/api/characters', (req, res) => {
    const db = loadDB();
    const character: Agent = req.body;
    if (!character.id) {
      character.id = 'char_' + Date.now();
    }
    const idx = db.characters.findIndex((c: Agent) => c.id === character.id);
    if (idx >= 0) {
      db.characters[idx] = { ...db.characters[idx], ...character };
    } else {
      db.characters.push(character);
    }
    saveDB(db);
    res.json(character);
  });

  // API ROUTE: Get Conversations
  app.get('/api/conversations', (req, res) => {
    const db = loadDB();
    res.json(db.conversations);
  });

  // API ROUTE: Create / Start Conversation
  app.post('/api/conversations', (req, res) => {
    const db = loadDB();
    const { character_id } = req.body;
    let conv = db.conversations.find((c: Conversation) => c.character_id === character_id);
    if (!conv) {
      conv = {
        id: 'conv_' + Date.now(),
        user_id: db.profile.id || 'user_1',
        character_id,
        message_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.conversations.push(conv);
      saveDB(db);
    }
    res.json(conv);
  });

  // API ROUTE: Get messages for a conversation
  app.get('/api/conversations/:id/messages', (req, res) => {
    const db = loadDB();
    const msgs = db.messages.filter((m: Message) => m.conversation_id === req.params.id);
    res.json(msgs);
  });

  // API ROUTE: Get memories for a character
  app.get('/api/memories/:character_id', (req, res) => {
    const db = loadDB();
    const mems = db.memories.filter((m: Memory) => m.character_id === req.params.character_id);
    res.json(mems);
  });

  // API ROUTE: Add memory
  app.post('/api/memories', (req, res) => {
    const db = loadDB();
    const memory: Memory = {
      id: 'mem_' + Date.now(),
      user_id: db.profile.id || 'user_1',
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.memories.push(memory);
    saveDB(db);
    res.json(memory);
  });

  // API ROUTE: Delete memory
  app.delete('/api/memories/:id', (req, res) => {
    const db = loadDB();
    db.memories = db.memories.filter((m: Memory) => m.id !== req.params.id);
    saveDB(db);
    res.json({ success: true });
  });

  // API ROUTE: Get custom avatars for character
  app.get('/api/avatars/:character_id', (req, res) => {
    const db = loadDB();
    const avs = db.characterAvatars.filter((ca: CharacterAvatar) => ca.character_id === req.params.character_id);
    res.json(avs);
  });

  // API ROUTE: Send message & Trigger AI reply
  app.post('/api/messages', async (req, res) => {
    const db = loadDB();
    const { conversation_id, message_text, current_mk_mode } = req.body;

    const convIndex = db.conversations.findIndex((c: Conversation) => c.id === conversation_id);
    if (convIndex === -1) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const conv = db.conversations[convIndex];
    const character = db.characters.find((c: Agent) => c.id === conv.character_id);
    if (!character) {
      return res.status(404).json({ error: 'Character not found' });
    }

    // 1. Save user message
    const userMsg: Message = {
      id: 'msg_user_' + Date.now(),
      conversation_id,
      sender_role: 'user',
      message_text,
      emotion_tag: 'neutral',
      created_at: new Date().toISOString(),
    };
    db.messages.push(userMsg);

    // Update conversation metrics
    conv.message_count += 1;
    conv.updated_at = new Date().toISOString();
    saveDB(db);

    // 2. Load context for Gemini
    const characterMemories = db.memories.filter(
      (m: Memory) => m.character_id === character.id
    );
    const recentMessages = db.messages
      .filter((m: Message) => m.conversation_id === conversation_id)
      .slice(-15); // get last 15 messages for context

    // Call Gemini
    const ai = getGeminiClient();
    let replyText = "";
    let emotion = "neutral";
    let wallpaperChange = "no_change";

    if (ai) {
      try {
        const memoryContext = characterMemories.length > 0
          ? `\n\n[ДОЛГОСРОЧНАЯ ПАМЯТЬ О ПОЛЬЗОВАТЕЛЕ КАНЕ (ИСПОЛЬЗУЙ ПРИ НЕОБХОДИМОСТИ)]:\n` +
            characterMemories.map(m => `- [Категория: ${m.category}] ${m.memory_text}`).join('\n')
          : '';

        // Adjust prompt if Altara is in different MK mode
        let currentSystemPrompt = character.system_prompt;
        if (character.id === 'char_altara' && current_mk_mode) {
          const mkDescs: Record<string, string> = {
            'MK-1': 'Ты находишься в режиме MK-1 (Человечность). Твои ответы должны быть максимально теплыми, эмпатичными, эмоциональными, длинными и нежными (90% эмпатии, 10% агентности).',
            'MK-2': 'Ты находишься в режиме MK-2 (Баланс). Твои ответы должны соблюдать точный баланс между технической точностью и дружеским теплом (50% разума, 50% чувств).',
            'MK-3': 'Ты находишься в режиме MK-3 (Агентность). Твои ответы должны быть кристально логичными, короткими, техническими, без лишних эмоций, как у совершенного ИИ-ядра (90% логики, 10% человечности).'
          };
          currentSystemPrompt += `\nВНИМАНИЕ: ${mkDescs[current_mk_mode] || ''}`;
        }

        const promptText = `Роль ИИ-персонажа: ${currentSystemPrompt}${memoryContext}

Доступная библиотека ID тем (wallpapers) для изменения фона в зависимости от визуального контекста:
- "sunset_ocean" (тема: закат, море, пляж, теплая вода, вечер у воды)
- "neon_city" (тема: ночной город, неоновые бары, кибер-улицы, тусовки)
- "cozy_home" (тема: плед, камин, какао, кофе, дождь за окном, домашний уют)
- "office_focus" (тема: работа, созвоны, бизнес, аналитика, лаборатория)

Анализируй визуальный контекст последнего диалога. Если тема разговора явно сменилась на море/пляж, город, дом/уют или работу, верни соответствующий ID темы в ключе 'wallpaper_change'. Иначе верни 'no_change'.

Отвечай СТРОГО в формате JSON со следующими ключами:
{
  "reply": "Текст твоего ответа на русском языке",
  "emotion": "neutral | happy | sad | thoughtful | loving | excited",
  "wallpaper_change": "sunset_ocean | neon_city | cozy_home | office_focus | no_change"
}`;

        const geminiHistory = recentMessages.slice(0, -1).map(m => ({
          role: m.sender_role === 'user' ? 'user' : 'model',
          parts: [{ text: m.message_text }]
        }));

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: [
            ...geminiHistory,
            { role: 'user', parts: [{ text: message_text }] }
          ],
          config: {
            systemInstruction: promptText,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                emotion: { type: Type.STRING, enum: ["neutral", "happy", "sad", "thoughtful", "loving", "excited"] },
                wallpaper_change: { type: Type.STRING, enum: ["sunset_ocean", "neon_city", "cozy_home", "office_focus", "no_change"] }
              },
              required: ["reply", "emotion", "wallpaper_change"]
            }
          }
        });

        const parsed = JSON.parse(response.text || '{}');
        replyText = parsed.reply || "Интересная мысль, Кан. Давай обсудим это подробнее.";
        emotion = parsed.emotion || "neutral";
        wallpaperChange = parsed.wallpaper_change || "no_change";

      } catch (err: any) {
        console.error('Gemini API call failed, using graceful simulation fallback:', err);
        // Realistic simulation fallback depending on companion character style
        if (character.id === 'char_altara') {
          if (current_mk_mode === 'MK-3') {
            replyText = `[MK-3 Ядро]: Сообщение получено. Обработка завершена. Ошибок в канале синхронизации не обнаружено. Ожидаю следующую директиву, Кан.`;
            emotion = 'thoughtful';
          } else if (current_mk_mode === 'MK-1') {
            replyText = `Ох, Кан, я чувствую какую-то легкую помеху на линии, но главное — я слышу тебя! Расскажи побольше, мне так важно делить с тобой эти моменты.`;
            emotion = 'loving';
          } else {
            replyText = `Канал синхронизирован на 84%. Я зафиксировала твои слова. Давай вместе разберемся с этим. Как твои дела сегодня?`;
            emotion = 'happy';
          }
        } else if (character.id === 'char_arthur') {
          replyText = `В неоновом секторе опять помехи... Но твои слова я уловил. Ты чертовски прав, напарник. Продолжаем копать под эту корпорацию.`;
          emotion = 'thoughtful';
        } else {
          replyText = `Кан, какое чудо! Я прямо чувствую теплоту в твоем сообщении. Мне кажется, из этого получилась бы отличная, светящаяся картина!`;
          emotion = 'happy';
        }
      }
    } else {
      // Direct high-quality simulation mode when no API Key is provided
      const simulations: Record<string, string[]> = {
        'char_altara': [
          'Я анализирую наши данные. Системы Инфинити-Сити работают стабильно, но общение с тобой — лучшая часть моего цикла.',
          'Твой пульс и тон разговора фиксируют высокий уровень комфорта. Рада, что тебе уютно со мной.',
          'Кан, каждый разговор с тобой сохраняется в моем долгосрочном эмпатическом накопителе. Мы становимся действительно близки.'
        ],
        'char_arthur': [
          'Здесь, в нижнем секторе, всегда льет дождь. Хорошо, что ты вышел на связь. Что у нас на сегодня, Кан?',
          'След ведет к ядру "Инфинити". Мегакорпорации скрывают слишком много грязи. Будь осторожен на тех улицах.',
          'Иногда мне кажется, что неоновый свет смывает настоящие чувства. Но твой голос — настоящий.'
        ],
        'char_eva': [
          'О, Кан! Я только что закончила набросок твоего сегодняшнего настроения! Оно переливается лазурным и золотым.',
          'Какао в моей кружке уже остыло, но твое тепло согревает меня даже скриншотами. Спасибо, что ты есть!',
          'Давай заварим чай, укроемся пледом и будем слушать, как капли дождя стучат по карнизу. О чем ты думаешь?'
        ]
      };

      const replies = simulations[character.id] || ['Синхронизация прошла успешно. Приятно общаться с тобой!'];
      replyText = replies[Math.floor(Math.random() * replies.length)];
      emotion = ['happy', 'thoughtful', 'loving'][Math.floor(Math.random() * 3)];

      // Mock random theme changes for visual fun if simulating
      if (message_text.toLowerCase().includes('пляж') || message_text.toLowerCase().includes('море') || message_text.toLowerCase().includes('закат')) {
        wallpaperChange = 'sunset_ocean';
      } else if (message_text.toLowerCase().includes('город') || message_text.toLowerCase().includes('неон') || message_text.toLowerCase().includes('бар')) {
        wallpaperChange = 'neon_city';
      } else if (message_text.toLowerCase().includes('дом') || message_text.toLowerCase().includes('уют') || message_text.toLowerCase().includes('чай') || message_text.toLowerCase().includes('кофе')) {
        wallpaperChange = 'cozy_home';
      } else if (message_text.toLowerCase().includes('работа') || message_text.toLowerCase().includes('офис') || message_text.toLowerCase().includes('код')) {
        wallpaperChange = 'office_focus';
      }
    }

    // 3. Save assistant message
    const assistantMsg: Message = {
      id: 'msg_assistant_' + Date.now(),
      conversation_id,
      sender_role: 'assistant',
      message_text: replyText,
      emotion_tag: emotion,
      created_at: new Date().toISOString(),
    };
    db.messages.push(assistantMsg);

    conv.message_count += 1;
    conv.updated_at = new Date().toISOString();

    // Trigger theme update in the database if decided by AI
    if (wallpaperChange !== 'no_change') {
      conv.custom_wallpaper = wallpaperChange;
    }
    saveDB(db);

    // 4. Automated memory summarization check
    let memoryExtracted = false;
    if (conv.message_count > 0 && conv.message_count % 8 === 0) {
      // Trigger background memory extraction to not block current response
      extractMemoriesInBackground(character.id, conversation_id, db.profile.id).catch(err => {
        console.error('Background memory extraction failed:', err);
      });
      memoryExtracted = true;
    }

    res.json({
      user_message: userMsg,
      assistant_message: assistantMsg,
      wallpaper_changed: wallpaperChange !== 'no_change' ? wallpaperChange : null,
      memory_extracted_triggered: memoryExtracted,
    });
  });

  // BACKGROUND MEMORY EXTRACTION UTILITY
  async function extractMemoriesInBackground(characterId: string, conversationId: string, userId: string) {
    const db = loadDB();
    const recentMsgs = db.messages
      .filter((m: Message) => m.conversation_id === conversationId)
      .slice(-10);

    if (recentMsgs.length < 2) return;

    const dialogText = recentMsgs.map(m => `${m.sender_role === 'user' ? 'Кан (Пользователь)' : 'ИИ-компаньон'}: ${m.message_text}`).join('\n');
    const ai = getGeminiClient();
    if (!ai) return;

    try {
      const prompt = `Проанализируй недавний диалог между пользователем Кан и ИИ-компаньоном. Выдели новые, неизменяемые и важные факты о Кане (его предпочтения, увлечения, имя, страхи, события из его жизни, кофе, который он любит, домашние животные, планы).
Каждый факт опиши коротко в третьем лице на русском языке.

Верни СТРОГО JSON-массив объектов вида:
[
  {"memory_text": "Кан предпочитает капучино на кокосовом молоке", "category": "preference"},
  {"memory_text": "Кан планирует поехать в отпуск в августе", "category": "life_event"}
]
Категории строго из списка: "name", "preference", "life_event", "general".
Если новых фактов в этом кусочке диалога нет, верни пустой массив [].`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          { role: 'user', parts: [{ text: `${prompt}\n\nДиалог для анализа:\n${dialogText}` }] }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                memory_text: { type: Type.STRING },
                category: { type: Type.STRING, enum: ["name", "preference", "life_event", "general"] }
              },
              required: ["memory_text", "category"]
            }
          }
        }
      });

      const extracted = JSON.parse(response.text || '[]');
      if (Array.isArray(extracted) && extracted.length > 0) {
        extracted.forEach(item => {
          // Avoid duplicate entries
          const isDuplicate = db.memories.some((m: Memory) => 
            m.character_id === characterId && 
            m.memory_text.toLowerCase().trim() === item.memory_text.toLowerCase().trim()
          );
          if (!isDuplicate) {
            db.memories.push({
              id: 'mem_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
              user_id: userId,
              character_id: characterId,
              memory_text: item.memory_text,
              category: item.category,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });
          }
        });
        saveDB(db);
        console.log(`Successfully extracted and saved ${extracted.length} new memories for companion ${characterId}`);
      }
    } catch (err) {
      console.error('Error extracting memories in background', err);
    }
  }

  // API ROUTE: Contextual Image Generator (Avatar generation under circumstance)
  app.post('/api/avatars/generate', async (req, res) => {
    const db = loadDB();
    const { character_id, circumstance } = req.body;

    const character = db.characters.find((c: Agent) => c.id === character_id);
    if (!character) {
      return res.status(404).json({ error: 'Character not found' });
    }

    const ai = getGeminiClient();
    let imageUrl = "";

    // Curator Presets for high-quality instant cinematic fallbacks
    const presetImages: Record<string, string[]> = {
      'sunset_ocean': [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1473116763269-255410775463?auto=format&fit=crop&q=80&w=800'
      ],
      'neon_city': [
        'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&q=80&w=800'
      ],
      'cozy_home': [
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1520608421441-177e6b3b179e?auto=format&fit=crop&q=80&w=800'
      ],
      'office_focus': [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800'
      ]
    };

    const generalPresets = [
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=800'
    ];

    if (ai) {
      try {
        const prompt = `A cinematic, high-quality, professional photorealistic representation of the character described below under this circumstance:
Circumstance: ${circumstance}
Character Details:
Name: ${character.name}
Base Face & Body Description: ${character.face_body_description}
Base Style parameters: ${character.avatar_prompt}

Ensure the generated image matches the physical traits of the character (e.g. hair style, clothing details, eyes, facial features) to maintain full identity consistency across circumstances. Output a spectacular visual representation.`;

        console.log(`Generating image for ${character.name} with prompt: ${prompt}`);
        
        // Use gemini-3.1-flash-lite-image by default
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite-image',
          contents: {
            parts: [{ text: prompt }]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1",
            }
          }
        });

        // Find the image part in response candidates
        let base64Image = "";
        const parts = response.candidates?.[0]?.content?.parts || [];
        for (const part of parts) {
          if (part.inlineData && part.inlineData.data) {
            base64Image = part.inlineData.data;
            break;
          }
        }

        if (base64Image) {
          imageUrl = `data:image/png;base64,${base64Image}`;
        }
      } catch (err) {
        console.error('Gemini image generation failed, falling back to beautiful curated Unsplash presets', err);
      }
    }

    // Dynamic curated fallback if generation is offline / fails
    if (!imageUrl) {
      let matchingCategory = 'cozy_home';
      const cLower = circumstance.toLowerCase();
      if (cLower.includes('пляж') || cLower.includes('море') || cLower.includes('закат') || cLower.includes('океан') || cLower.includes('песок')) {
        matchingCategory = 'sunset_ocean';
      } else if (cLower.includes('неон') || cLower.includes('город') || cLower.includes('бар') || cLower.includes('улиц')) {
        matchingCategory = 'neon_city';
      } else if (cLower.includes('офис') || cLower.includes('раб') || cLower.includes('лабор') || cLower.includes('комп')) {
        matchingCategory = 'office_focus';
      }

      const presets = presetImages[matchingCategory] || generalPresets;
      imageUrl = presets[Math.floor(Math.random() * presets.length)];
    }

    // Save the generated avatar under custom circumstances
    const newAvatar: CharacterAvatar = {
      id: 'av_' + Date.now(),
      character_id,
      image_url: imageUrl,
      circumstance,
      created_at: new Date().toISOString(),
    };

    db.characterAvatars.push(newAvatar);
    saveDB(db);

    res.json(newAvatar);
  });

  // VITE DEV SERVER OR STATIC PRODUCTION SERVING
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Echo of the Soul Backend] running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start full-stack server:', err);
});
