import { supabase } from '@/integrations/supabase/client';

export const logAction = async (
  username: string,
  action: string,
  details: string = '',
  entityType: string = '',
  entityId: string = ''
) => {
  try {
    await supabase.from('audit_logs').insert({
      username,
      action,
      details,
      entity_type: entityType,
      entity_id: entityId,
    });
  } catch (e) {
    console.error('Failed to log action:', e);
  }
};
