import { useState, useEffect } from 'react';
import { Shield, Clock, Search, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

type AuditLog = Tables<'audit_logs'>;

interface AuditLogModuleProps {
  operatorName: string;
}

const AuditLogModule = ({ operatorName }: AuditLogModuleProps) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const checkAdmin = () => {
    if (operatorName === 'ADMIN' && adminPassword === 'ADMINISLIRONSOLOMON') {
      setIsAdmin(true);
      setAuthError('');
      fetchLogs();
    } else {
      setAuthError('גישה נדחתה — אין הרשאת אדמין');
    }
  };

  const fetchLogs = async () => {
    const { data } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200);
    if (data) setLogs(data);
  };

  useEffect(() => {
    if (operatorName === 'ADMIN') {
      // Show password prompt
    }
  }, [operatorName]);

  const filteredLogs = logs.filter(l =>
    !searchQuery || l.action.includes(searchQuery) || l.username.includes(searchQuery) || (l.details || '').includes(searchQuery)
  );

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-full" dir="rtl">
        <div className="nsoc-panel p-8 w-96 text-center">
          <Lock className="w-12 h-12 mx-auto mb-4 text-nsoc-gold" />
          <h3 className="text-lg font-bold mb-2 text-primary">גישה מוגבלת</h3>
          <p className="text-sm text-muted-foreground mb-4">לוגי המערכת זמינים רק למנהל מערכת</p>
          {operatorName === 'ADMIN' ? (
            <div className="space-y-3">
              <input type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)}
                placeholder="סיסמת אדמין" className="nsoc-glow-input w-full text-center" dir="ltr"
                onKeyDown={e => e.key === 'Enter' && checkAdmin()} />
              {authError && <p className="text-destructive text-xs">{authError}</p>}
              <button onClick={checkAdmin} className="nsoc-btn-primary w-full text-sm">אמת זהות</button>
            </div>
          ) : (
            <p className="text-xs text-destructive">יש להתחבר כמשתמש ADMIN כדי לגשת ללוגים</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" dir="rtl">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3 mb-3">
          <Shield className="w-5 h-5 text-nsoc-gold" />
          <h2 className="text-primary font-bold">לוגי מערכת</h2>
          <span className="text-xs text-muted-foreground mr-auto">{logs.length} רשומות</span>
        </div>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="חפש בלוגים..." className="nsoc-glow-input w-full pr-10" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto nsoc-scrollbar p-4 space-y-2">
        {filteredLogs.map(log => (
          <div key={log.id} className="nsoc-panel p-3 text-sm">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-primary">{log.username}</span>
                <span className="text-muted-foreground">—</span>
                <span className="font-medium">{log.action}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                {new Date(log.created_at).toLocaleString('he-IL')}
              </div>
            </div>
            {log.details && <p className="text-xs text-muted-foreground">{log.details}</p>}
            {log.entity_type && <span className="text-[10px] bg-secondary px-2 py-0.5 rounded mt-1 inline-block">{log.entity_type} {log.entity_id ? `#${log.entity_id.slice(0, 8)}` : ''}</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuditLogModule;
