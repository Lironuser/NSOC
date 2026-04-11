import { useState, useRef, useEffect } from 'react';
import { Brain, Send, Mic, MicOff, Volume2, VolumeX, AlertTriangle, Map, FileText, Siren } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AIModule = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'שלום, אני ARIA — מערכת הבינה המלאכותית לתמיכה בהחלטות ביטחוניות. כיצד אוכל לסייע?' }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const generateResponse = (userMsg: string): string => {
    // Simulated AI responses
    const lower = userMsg.toLowerCase();
    if (lower.includes('איום') || lower.includes('threat')) {
      return 'ניתוח איומים נוכחי:\n\n🔴 **רמת איום גבוהה** באזור הצפון — זוהתה פעילות חריגה בגבול הצפוני.\n\n🟡 **רמת איום בינונית** באזור עוטף עזה — ירי רקטות ספורדי.\n\n🟢 **מרכז הארץ** — שגרה, ללא איומים מיידיים.\n\nהמלצה: להעלות כוננות באזור הצפון לרמת "מוגבר".';
    }
    if (lower.includes('מצב') || lower.includes('situation') || lower.includes('שטח')) {
      return '**הערכת מצב — ' + new Date().toLocaleDateString('he-IL') + '**\n\n📍 חזית צפון: פעילות חיזבאללה מוגברת, 3 חדירות כטב"מ ב-24 שעות האחרונות.\n\n📍 חזית דרום: רגיעה יחסית, ירי מרגמות בודד.\n\n📍 יו"ש: מעצר חשודים ברמאללה, מצב ביטחוני יציב.\n\n🌤️ מזג אוויר: תנאים טובים לפעילות אווירית.\n\nרמת מוכנות כוחות: **92%**';
    }
    if (lower.includes('דוח') || lower.includes('report')) {
      return '📋 **דוח מצב — NSOC**\n\nתאריך: ' + new Date().toLocaleDateString('he-IL') + '\nשעה: ' + new Date().toLocaleTimeString('he-IL', { hour12: false }) + '\n\n**סיכום אירועים:**\n- התראות פעילות: 12\n- אירועים שטופלו: 8\n- אירועים בטיפול: 4\n\n**כוחות:**\n- כוננות צפון: מלאה\n- כוננות דרום: חלקית\n- כוח אוויר: זמין\n\n**המלצות:**\n1. תגבור סיירות גבול צפון\n2. עדכון מודיעין לגזרת יו"ש\n3. המשך ניטור ימי';
    }
    if (lower.includes('חירום') || lower.includes('emergency')) {
      return '🚨 **פרוטוקול חירום מופעל**\n\n**שלב 1:** אישור אירוע — האם האיום מאומת? ✅\n\n**שלב 2:** הפעלת כוחות — התראה לכל גזרות הפיקוד\n\n**שלב 3:** הגנה אזרחית — הנחיות לפתיחת מרחבים מוגנים\n\n**שלב 4:** תגובה — הפעלת כיפת ברזל / חץ / קלע דוד\n\n**שלב 5:** עדכון דרג מדיני — דיווח לקבינט\n\nהאם לבצע הפעלה של אחד השלבים?';
    }
    return 'הבנתי את הבקשה שלך. אני מנתח את המידע ומכין תשובה מפורטת.\n\nלצורך ניתוח מדויק יותר, אנא ספק פרטים נוספים על:\n- אזור גיאוגרפי ספציפי\n- מסגרת זמן\n- סוג האיום או המשימה\n\nאני זמין לכל שאלה נוספת.';
  };

  const sendMessage = (content: string) => {
    if (!content.trim()) return;
    const userMsg: Message = { role: 'user', content };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      const response = generateResponse(content);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsThinking(false);
      if (voiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(response.replace(/[*#🔴🟡🟢📍🌤️📋🚨✅]/g, ''));
        utterance.lang = 'he-IL';
        speechSynthesis.speak(utterance);
      }
    }, 1500);
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) return;
    if (isListening) {
      setIsListening(false);
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'he-IL';
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
  };

  const quickActions = [
    { icon: AlertTriangle, label: 'נתח איום נוכחי', msg: 'נתח את מצב האיומים הנוכחי בכל הגזרות' },
    { icon: Map, label: 'הערך מצב שטח', msg: 'הערך את המצב הביטחוני בשטח כרגע' },
    { icon: FileText, label: 'הכן דוח מצב', msg: 'הכן דוח מצב מפורט' },
    { icon: Siren, label: 'פרוטוקול חירום', msg: 'הפעל פרוטוקול חירום' },
  ];

  return (
    <div className="flex flex-col h-full bg-card relative overflow-hidden">
      {/* Neural network background */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%">
          {Array.from({ length: 20 }, (_, i) => (
            <circle key={i} cx={`${Math.random() * 100}%`} cy={`${Math.random() * 100}%`} r="2"
              fill="hsl(193, 100%, 50%)" opacity="0.5">
              <animate attributeName="opacity" values="0.2;0.8;0.2" dur={`${2 + Math.random() * 3}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </svg>
      </div>

      {/* Header */}
      <div className="relative z-10 p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-primary flex items-center justify-center relative">
            <Brain className="w-5 h-5 text-primary" />
            <div className="absolute inset-0 rounded-full border border-primary/30 pulse-ring" />
          </div>
          <div>
            <h2 className="text-primary font-bold text-sm">ARIA</h2>
            <p className="text-xs text-muted-foreground">Adaptive Response Intelligence Agent</p>
          </div>
        </div>
        <button onClick={() => setVoiceEnabled(!voiceEnabled)}
          className="p-2 rounded text-muted-foreground hover:text-primary transition-colors">
          {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Quick Actions */}
      <div className="relative z-10 p-3 border-b border-border flex gap-2 overflow-x-auto" dir="rtl">
        {quickActions.map((action, i) => (
          <button key={i} onClick={() => sendMessage(action.msg)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-xs text-secondary-foreground hover:bg-primary/20 hover:text-primary transition-all whitespace-nowrap border border-border">
            <action.icon className="w-3.5 h-3.5" />
            {action.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="relative z-10 flex-1 overflow-y-auto nsoc-scrollbar p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-lg px-4 py-3 text-sm ${
              msg.role === 'user'
                ? 'bg-primary/20 border border-primary/30'
                : 'bg-secondary border border-border'
            }`} dir="rtl">
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-secondary border border-border rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="relative z-10 p-4 border-t border-border">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
          <button type="button" onClick={toggleVoiceInput}
            className={`p-3 rounded-lg border transition-all ${
              isListening ? 'bg-nsoc-red/20 border-nsoc-red text-nsoc-red' : 'bg-secondary border-border text-muted-foreground hover:text-primary'
            }`}>
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="הקלד פקודה או שאלה..."
            className="nsoc-glow-input flex-1"
            dir="rtl"
          />
          <button type="submit" disabled={!input.trim() || isThinking}
            className="nsoc-btn-primary px-4 disabled:opacity-30">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIModule;
