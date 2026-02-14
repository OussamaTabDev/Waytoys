import { useState } from 'react';
import { Puzzle, Check, ExternalLink, Trash2 } from 'lucide-react';

const installedPlugins = [
  { 
    id: 'calculator', 
    name: 'Calculator', 
    description: 'Quick math calculations in launcher',
    version: '1.2.0',
    enabled: true,
    author: 'WayToys Team'
  },
  { 
    id: 'unit-converter', 
    name: 'Unit Converter', 
    description: 'Convert units directly from search',
    version: '1.0.3',
    enabled: true,
    author: 'Community'
  },
  { 
    id: 'dictionary', 
    name: 'Dictionary', 
    description: 'Word definitions and synonyms',
    version: '0.9.1',
    enabled: false,
    author: 'Community'
  },
];

const availablePlugins = [
  {
    id: 'emoji-picker',
    name: 'Emoji Picker',
    description: 'Quick emoji search and insertion',
    downloads: '12.5k',
  },
  {
    id: 'clipboard-history',
    name: 'Clipboard History',
    description: 'Access your clipboard history',
    downloads: '8.2k',
  },
];

export function PluginsPage() {
  const [plugins, setPlugins] = useState(installedPlugins);

  const togglePlugin = (id: string) => {
    setPlugins(plugins.map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Plugins</h1>
        <p className="text-muted-foreground mt-1">
          Extend WayToys with community plugins
        </p>
      </div>

      {/* Installed */}
      <div className="space-y-4">
        <h2 className="section-title">Installed</h2>

        <div className="space-y-3">
          {plugins.map((plugin) => (
            <div key={plugin.id} className="tool-card">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    plugin.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                  }`}>
                    <Puzzle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{plugin.name}</h3>
                      <span className="text-xs text-muted-foreground">v{plugin.version}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{plugin.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">by {plugin.author}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => togglePlugin(plugin.id)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                      plugin.enabled
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {plugin.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available */}
      <div className="space-y-4">
        <h2 className="section-title">Available Plugins</h2>

        <div className="grid grid-cols-2 gap-4">
          {availablePlugins.map((plugin) => (
            <div key={plugin.id} className="tool-card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                  <Puzzle className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground">{plugin.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{plugin.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">{plugin.downloads} downloads</p>
                </div>
              </div>
              <button className="mt-4 w-full py-2 text-sm font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors">
                Install
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Browse More */}
      <a
        href="#"
        className="flex items-center justify-center gap-2 py-3 text-sm font-medium text-primary hover:bg-primary/5 rounded-xl border border-dashed border-primary/30 transition-colors"
      >
        <ExternalLink className="w-4 h-4" />
        Browse Plugin Directory
      </a>
    </div>
  );
}
