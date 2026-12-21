/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { RosterPage } from './components/RosterPage';
import { DialoguesPage } from './components/DialoguesPage';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ProfileCabinet } from './components/ProfileCabinet';
import { applyTheme, getCurrentThemeId } from './utils/theme';
import { Toaster } from 'sonner';
import { MessageSquare, Users, Home, Settings } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'landing' | 'roster' | 'dialogues' | 'chat' | 'profile'>('landing');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    // Apply saved or initial theme immediately
    const initialTheme = getCurrentThemeId();
    applyTheme(initialTheme);

    // Fetch user profile on mount
    fetch('/api/profile')
      .then((res) => res.json())
      .then((data) => {
        setProfile(data);
        if (data?.theme) {
          applyTheme(data.theme);
        }
      })
      .catch((err) => console.error('Error fetching profile', err));
  }, []);

  const handleNavigateToChat = (agentId: string) => {
    setSelectedAgentId(agentId);
    setCurrentTab('chat');
  };

  return (
    <div className="w-full h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-between overflow-hidden select-none transition-colors duration-300">
      
      {/* Toast Alerts Engine */}
      <Toaster position="top-center" theme="dark" closeButton richColors />

      {/* Main Responsive Routing Canvas */}
      <div className="flex-1 w-full overflow-hidden">
        {currentTab === 'landing' && (
          <LandingPage onNavigate={(tab) => setCurrentTab(tab)} />
        )}
        
        {currentTab === 'roster' && (
          <RosterPage onNavigateToChat={handleNavigateToChat} />
        )}
        
        {currentTab === 'dialogues' && (
          <DialoguesPage onNavigateToChat={handleNavigateToChat} />
        )}
        
        {currentTab === 'chat' && (
          <ChatWorkspace 
            agentId={selectedAgentId} 
            onBack={() => {
              setSelectedAgentId(null);
              setCurrentTab('roster');
            }} 
          />
        )}

        {currentTab === 'profile' && (
          <ProfileCabinet
            profile={profile}
            onProfileUpdate={(updated) => setProfile(updated)}
            onBack={() => {
              setCurrentTab('roster');
            }}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        )}
      </div>

      {/* Bottom Navigation Grid - Hidden in landing screen or when actively chatting */}
      {currentTab !== 'landing' && currentTab !== 'chat' && (
        <nav className="w-full h-[56px] flex-shrink-0 bg-[var(--nav-bg)] backdrop-blur-xl border-t border-[var(--border-color)] flex items-center justify-around z-20 transition-colors duration-300">
          
          <button
            onClick={() => {
              setCurrentTab('landing');
              setSelectedAgentId(null);
            }}
            className="flex flex-col items-center justify-center gap-1 text-[var(--text-secondary)] opacity-60 hover:opacity-100 transition-opacity min-h-[44px] min-w-[48px] touch-manipulation"
          >
            <Home className="w-5 h-5" />
            <span className="text-[9px] font-semibold tracking-wider font-mono">Главная</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('roster');
              setSelectedAgentId(null);
            }}
            className={`flex flex-col items-center justify-center gap-1 transition-all min-h-[44px] min-w-[48px] touch-manipulation ${
              currentTab === 'roster' 
                ? 'text-[var(--accent-primary)] font-bold opacity-100' 
                : 'text-[var(--text-secondary)] opacity-60 hover:opacity-100'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[9px] font-semibold tracking-wider font-mono">Галерея</span>
          </button>

          <button
            onClick={() => {
              setCurrentTab('dialogues');
              setSelectedAgentId(null);
            }}
            className={`flex flex-col items-center justify-center gap-1 transition-all min-h-[44px] min-w-[48px] touch-manipulation ${
              currentTab === 'dialogues' 
                ? 'text-[var(--accent-primary)] font-bold opacity-100' 
                : 'text-[var(--text-secondary)] opacity-60 hover:opacity-100'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[9px] font-semibold tracking-wider font-mono">Диалоги</span>
          </button>

          {/* Profile Cabinet Button */}
          <button
            id="nav-profile-cabinet-tab"
            onClick={() => {
              setCurrentTab('profile');
              setSelectedAgentId(null);
            }}
            className={`flex flex-col items-center justify-center gap-1 transition-all min-h-[44px] min-w-[48px] touch-manipulation ${
              currentTab === 'profile' 
                ? 'text-[var(--accent-primary)] font-bold opacity-100' 
                : 'text-[var(--text-secondary)] opacity-60 hover:opacity-100'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[9px] font-semibold tracking-wider font-mono">Кабинет</span>
          </button>

        </nav>
      )}

    </div>
  );
}
