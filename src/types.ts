/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Profile {
  id: string;
  username: string;
  avatar_url: string;
  chat_wallpaper: string;
  tts_enabled: boolean;
  theme?: string;
  status_text?: string;
  created_at?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  system_prompt: string;
  base_avatar_url: string;
  avatar_prompt: string;
  face_body_description: string;
  voice_settings: {
    lang: string;
    pitch: number;
    rate: number;
  };
  created_by?: string;
  created_at?: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  character_id: string;
  custom_wallpaper?: string;
  message_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_role: 'user' | 'assistant' | 'system';
  message_text: string;
  voice_url?: string;
  media_url?: string;
  emotion_tag: string; // neutral, happy, sad, thoughtful, loving, excited
  created_at?: string;
}

export interface Memory {
  id: string;
  user_id: string;
  character_id: string;
  memory_text: string;
  category: 'name' | 'preference' | 'life_event' | 'general';
  created_at?: string;
  updated_at?: string;
}

export interface CharacterAvatar {
  id: string;
  character_id: string;
  image_url: string;
  circumstance: string;
  created_at?: string;
}
