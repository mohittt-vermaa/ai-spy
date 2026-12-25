/**
 * Hook for accessing Electron API from renderer
 */

import { useEffect, useState } from 'react';
import type { Agent, AppConfig, ElectronAPI, ProviderConfig, ProviderConfigMap } from '../../shared/types';

export function useElectronAPI(): ElectronAPI {
  const [api, setApi] = useState<ElectronAPI | null>(() => window.electronAPI ?? null);

  useEffect(() => {
    if (api) return;
    // Wait for preload to be ready
    const checkApi = setInterval(() => {
      if (window.electronAPI) {
        setApi(window.electronAPI);
        clearInterval(checkApi);
      }
    }, 50);
    return () => clearInterval(checkApi);
  }, [api]);

  // Return a mock API if not ready (for development)
  if (!api) {
    return createMockAPI();
  }

  return api;
}

function createMockAPI(): ElectronAPI {
  const mockAgents: Agent[] = [
    { id: 'pm-1', name: 'Nova', role: 'project-manager' as const, state: 'idle' as const, position: { x: 100, y: 150 }, color: '#ff6b6b', currentTask: null, taskProgress: 0, description: '', personality: '', provider: 'claude', targetPosition: null, lastActivity: Date.now(), providerConfig: {}, avatar: { front: '', back: '', left: '', right: '', portrait: '' } },
    { id: 'se-1', name: 'Codex', role: 'software-engineer' as const, state: 'working' as const, position: { x: 300, y: 150 }, color: '#4ecdc4', currentTask: 'Implementing auth module', taskProgress: 45, description: '', personality: '', provider: 'claude', targetPosition: null, lastActivity: Date.now(), providerConfig: {}, avatar: { front: '', back: '', left: '', right: '', portrait: '' } },
    { id: 'ux-1', name: 'Pixel', role: 'ui-ux-designer' as const, state: 'thinking' as const, position: { x: 500, y: 150 }, color: '#ffe66d', currentTask: 'Designing dashboard', taskProgress: 20, description: '', personality: '', provider: 'claude', targetPosition: null, lastActivity: Date.now(), providerConfig: {}, avatar: { front: '', back: '', left: '', right: '', portrait: '' } },
    { id: 'qa-1', name: 'Check', role: 'qa-tester' as const, state: 'idle' as const, position: { x: 700, y: 150 }, color: '#95e1d3', currentTask: null, taskProgress: 0, description: '', personality: '', provider: 'claude', targetPosition: null, lastActivity: Date.now(), providerConfig: {}, avatar: { front: '', back: '', left: '', right: '', portrait: '' } },
    { id: 'po-1', name: 'Vision', role: 'product-owner' as const, state: 'meeting', position: { x: 900, y: 150 }, color: '#dda0dd', currentTask: 'Sprint planning', taskProgress: 0, description: '', personality: '', provider: 'claude', targetPosition: null, lastActivity: Date.now(), providerConfig: {}, avatar: { front: '', back: '', left: '', right: '', portrait: '' } },
  ];

  const mockProviders: ProviderConfigMap = {
      claude: { name: 'Claude Code', description: 'Local Claude Code CLI', executable: 'claude', defaultModel: 'claude-sonnet-4-5', supportsApiKey: false, configFields: ['executable', 'workspacePath'] },
      anthropic: { name: 'Anthropic API', description: 'Direct Anthropic API access', defaultModel: 'claude-sonnet-4-5', supportsApiKey: true, apiKeyEnvVar: 'ANTHROPIC_API_KEY', configFields: ['apiKey', 'model', 'baseUrl'] },
      openai: { name: 'OpenAI', description: 'OpenAI API access', defaultModel: 'gpt-4o', supportsApiKey: true, apiKeyEnvVar: 'OPENAI_API_KEY', configFields: ['apiKey', 'model', 'baseUrl'] },
      gemini: { name: 'Gemini', description: 'Google Gemini API access', defaultModel: 'gemini-1.5-pro', supportsApiKey: true, apiKeyEnvVar: 'GEMINI_API_KEY', configFields: ['apiKey', 'model', 'baseUrl'] },
      custom: { name: 'Custom (OpenAI-compatible)', description: 'Any OpenAI-compatible endpoint', defaultModel: '', supportsApiKey: true, apiKeyEnvVar: 'CUSTOM_API_KEY', configFields: ['apiKey', 'model', 'baseUrl'] },
    };

  const mockConfig: AppConfig = { office: { mapId: 'default', theme: 'cyberpunk', highlightColor: '#00ff88' }, agents: [], providers: mockProviders, claude: { executable: 'claude', workspacePath: '', autoStart: false, telemetryPort: 8765 }, ui: { pixelScale: 2, showGrid: false, animationSpeed: 1.0, theme: 'dark' } };

  return {
    config: {
      get: () => Promise.resolve(mockConfig),
      update: (u) => Promise.resolve({ ...mockConfig, ...u }),
      updateOffice: (u) => Promise.resolve({ ...mockConfig, office: { ...mockConfig.office, ...u } }),
      updateClaude: (u) => Promise.resolve({ ...mockConfig, claude: { ...mockConfig.claude, ...u } }),
      updateUI: (u) => Promise.resolve({ ...mockConfig, ui: { ...mockConfig.ui, ...u } }),
    },
    providers: {
      getAll: () => Promise.resolve(mockProviders),
      get: (p) => Promise.resolve(mockProviders[p] as ProviderConfig),
      update: (p, u) => Promise.resolve({ ...(mockProviders[p] as ProviderConfig), ...u }),
    },
    agents: {
      getAll: () => Promise.resolve(mockAgents),
      get: (id) => Promise.resolve(mockAgents.find(a => a.id === id)),
      add: (a) => Promise.resolve([...mockAgents, { ...a, avatar: a.avatarPaths, position: { x: 0, y: 0 }, targetPosition: null, state: 'idle' as const, currentTask: null, taskProgress: 0, lastActivity: Date.now(), color: '#ffffff' }]),
      remove: (id) => Promise.resolve(mockAgents.filter(a => a.id !== id)),
      update: (id, u) => { const agent = mockAgents.find(a => a.id === id); return Promise.resolve(agent ? { ...agent, ...u, avatar: u.avatarPaths ?? agent.avatar } : undefined); },
      start: () => Promise.resolve(true),
      stop: () => Promise.resolve(true),
      startAll: () => Promise.resolve(true),
      stopAll: () => Promise.resolve(true),
      updateProvider: (id, p, pc) => { const agent = mockAgents.find(a => a.id === id); return Promise.resolve(agent ? { ...agent, provider: p, providerConfig: pc } : undefined); },
      onUpdate: (cb) => { const agent = mockAgents[1]; if (agent) cb(agent); return () => {}; },
      onActivity: (_cb) => { return () => {}; },
    },
    projects: {
      getAll: () => Promise.resolve([{ id: 'proj-1', name: 'Mission Control', path: '/tmp/mission-control', description: 'AI Agent Office', agents: [], tasks: [], createdAt: Date.now(), updatedAt: Date.now() }]),
      getCurrent: () => Promise.resolve({ id: 'proj-1', name: 'Mission Control', path: '/tmp/mission-control', description: 'AI Agent Office', agents: [], tasks: [], createdAt: Date.now(), updatedAt: Date.now() }),
      create: (n, p, d) => Promise.resolve({ id: 'new', name: n, path: p, description: d ?? '', agents: [], tasks: [], createdAt: Date.now(), updatedAt: Date.now() }),
      load: () => Promise.resolve(null),
      delete: () => Promise.resolve(true),
      selectFolder: () => Promise.resolve('/tmp/test'),
    },
    tasks: {
      add: (pid, t) => Promise.resolve({ ...t, id: 'task-new', createdAt: Date.now(), updatedAt: Date.now() }),
      update: (pid, tid, u) => Promise.resolve({ id: tid, title: '', description: '', status: 'todo' as const, assignee: null, createdAt: Date.now(), updatedAt: Date.now(), priority: 'medium' as const, tags: [], ...u }),
      delete: () => Promise.resolve(true),
      move: (pid, tid, s) => Promise.resolve({ id: tid, title: '', description: '', status: s, assignee: null, createdAt: Date.now(), updatedAt: Date.now(), priority: 'medium' as const, tags: [] }),
      assign: (pid, tid, aid) => Promise.resolve({ id: tid, title: '', description: '', status: 'todo' as const, assignee: aid, createdAt: Date.now(), updatedAt: Date.now(), priority: 'medium' as const, tags: [] }),
    },
    office: {
      loadMap: () => Promise.resolve(true),
      getMap: () => Promise.resolve(null),
    },
    telemetry: {
      getPort: () => Promise.resolve(8765),
      getClients: () => Promise.resolve(0),
      onTelemetry: (_cb) => () => {},
    },
    fs: {
      readFile: () => Promise.resolve(''),
      writeFile: () => Promise.resolve(true),
      listDir: () => Promise.resolve([]),
    },
    system: {
      openExternal: () => Promise.resolve(true),
      showItemInFolder: () => Promise.resolve(true),
    },
    window: {
      minimize: () => {},
      maximize: () => {},
      close: () => {},
      onClose: (_cb) => () => {},
    },
  };
}