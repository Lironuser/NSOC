import { useState, useEffect } from 'react';
import { Shield, Radio, AlertTriangle, Brain, Map, Settings, Search } from 'lucide-react';
import { ThreatLevel, threatLevelConfig } from '@/lib/mock-data';

interface TopBarProps {
  operatorName: string;
  threatLevel: ThreatLevel;
  activeModule: string;
  onModuleChange: (module: string) => void;
}

const TopBar = ({ operatorName, threatLevel, activeModule, onModuleChange }: TopBarProps) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const tlConfig = threatLevelConfig[threatLevel];

  const modules = [
    { id: 'alerts', icon: AlertTriangle, label: 'חמ"ל' },
    { id: 'ai', icon: Brain, label: 'AI' },
    { id: 'intel', icon: Search, label: 'מודיעין' },
    { id: 'map', icon: Map, label: 'מפה' },
    { id: 'settings', icon: Settings, label: 'הגדרות' },
  ];

  return (
    <header className="h-12 bg-card border-b border-border flex items-center px-4 justify-between shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <span className="text-primary font-bold text-sm tracking-wider">NSOC</span>
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-nsoc-red blink" />
          <span className="text-xs text-muted-foreground">LIVE</span>
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-0.5 rounded text-background font-bold"
            style={{ backgroundColor: tlConfig.color }}>
            {tlConfig.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {modules.map(m => (
          <button key={m.id}
            onClick={() => onModuleChange(m.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-all ${
              activeModule === m.id
                ? 'bg-primary/20 text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            }`}
          >
            <m.icon className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{m.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 text-xs">
        <span className="text-muted-foreground" dir="rtl">מפעיל: {operatorName}</span>
        <div className="font-mono text-primary">
          {time.toLocaleTimeString('he-IL', { hour12: false })}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
