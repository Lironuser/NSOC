import { useState } from 'react';
import { Settings, Globe, Bell, Shield, Monitor } from 'lucide-react';

const SettingsModule = () => {
  const [language, setLanguage] = useState('he');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [alertFreq, setAlertFreq] = useState(3);

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6" dir="rtl">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="w-6 h-6 text-primary" />
        <h2 className="text-xl font-bold text-primary">הגדרות מערכת</h2>
      </div>

      <div className="nsoc-panel p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-medium">שפה / Language</h3>
        </div>
        <div className="flex gap-2 mr-8">
          <button onClick={() => setLanguage('he')}
            className={`px-4 py-2 rounded text-sm ${language === 'he' ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-muted-foreground border border-border'}`}>
            עברית
          </button>
          <button onClick={() => setLanguage('en')}
            className={`px-4 py-2 rounded text-sm ${language === 'en' ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-secondary text-muted-foreground border border-border'}`}>
            English
          </button>
        </div>
      </div>

      <div className="nsoc-panel p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-medium">התראות</h3>
        </div>
        <div className="mr-8 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={soundEnabled} onChange={() => setSoundEnabled(!soundEnabled)}
              className="accent-primary" />
            <span className="text-sm">צלילי התראה</span>
          </label>
          <div>
            <label className="text-sm text-muted-foreground">תדירות סריקה (שניות): {alertFreq}</label>
            <input type="range" min={1} max={10} value={alertFreq}
              onChange={(e) => setAlertFreq(Number(e.target.value))}
              className="w-full mt-1 accent-primary" />
          </div>
        </div>
      </div>

      <div className="nsoc-panel p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Monitor className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-medium">מידע מערכת</h3>
        </div>
        <div className="mr-8 text-sm space-y-1 text-muted-foreground">
          <p>גרסה: NSOC v3.2.1</p>
          <p>סטטוס: פעיל ✅</p>
          <p>זמן פעילות: {Math.floor(Math.random() * 720) + 100} שעות</p>
          <p>רמת סיווג: סודי ביותר</p>
        </div>
      </div>

      <div className="nsoc-panel p-4">
        <div className="flex items-center gap-3 mb-3">
          <Shield className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-medium">אבטחה</h3>
        </div>
        <button className="px-4 py-2 text-sm bg-nsoc-red/20 text-nsoc-red border border-nsoc-red/30 rounded hover:bg-nsoc-red/30 transition-all">
          נעילת מערכת
        </button>
      </div>
    </div>
  );
};

export default SettingsModule;
