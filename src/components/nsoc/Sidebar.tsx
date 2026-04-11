import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Brain, Search, Map, Settings, ChevronLeft, ChevronRight, Shield, FileText } from 'lucide-react';

interface SidebarProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
}

const modules = [
  { id: 'alerts', icon: AlertTriangle, label: 'חמ"ל התראות', sublabel: 'Alerts Command', color: 'text-nsoc-red' },
  { id: 'ai', icon: Brain, label: 'מערכת AI', sublabel: 'ARIA System', color: 'text-primary' },
  { id: 'intel', icon: Search, label: 'מודיעין', sublabel: 'Intelligence', color: 'text-nsoc-gold' },
  { id: 'map', icon: Map, label: 'מפה מבצעית', sublabel: 'Operations Map', color: 'text-nsoc-green' },
  { id: 'logs', icon: FileText, label: 'לוגי מערכת', sublabel: 'Audit Logs', color: 'text-purple-400' },
  { id: 'settings', icon: Settings, label: 'הגדרות', sublabel: 'Settings', color: 'text-muted-foreground' },
];

const Sidebar = ({ activeModule, onModuleChange }: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 60 : 240 }}
      transition={{ duration: 0.3 }}
      className="bg-card border-r border-border flex flex-col shrink-0 overflow-hidden"
    >
      <div className="p-3 flex items-center justify-between border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-primary font-bold text-xs tracking-wider">MODULES</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="text-muted-foreground hover:text-primary p-1">
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 py-2 space-y-1 px-2">
        {modules.map(m => (
          <button
            key={m.id}
            onClick={() => onModuleChange(m.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all text-right ${
              activeModule === m.id
                ? 'bg-primary/10 border border-primary/30'
                : 'hover:bg-secondary border border-transparent'
            }`}
          >
            <m.icon className={`w-5 h-5 shrink-0 ${activeModule === m.id ? m.color : 'text-muted-foreground'}`} />
            {!collapsed && (
              <div className="text-right flex-1" dir="rtl">
                <div className={`text-sm font-medium ${activeModule === m.id ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {m.label}
                </div>
                <div className="text-xs text-muted-foreground">{m.sublabel}</div>
              </div>
            )}
          </button>
        ))}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-border text-center">
          <p className="text-[10px] text-muted-foreground tracking-wider">NSOC v3.2.1</p>
          <p className="text-[10px] text-muted-foreground">TOP SECRET // SI</p>
        </div>
      )}
    </motion.aside>
  );
};

export default Sidebar;
