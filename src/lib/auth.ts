import { supabase } from '@/integrations/supabase/client';

export async function loginOperator(name: string, password: string) {
  // Admin hardcoded
  if (name === 'Admin' && password === 'AdminIsLironSolomon') {
    return { success: true, operator: { name: 'Admin', role: 'admin' } };
  }

  const { data, error } = await supabase
    .from('operators')
    .select('*')
    .eq('name', name)
    .eq('approved', true)
    .single();

  if (error || !data) return { success: false, error: 'מפעיל לא נמצא' };

  const valid = await bcrypt.compare(password, data.password_hash);
  if (!valid) return { success: false, error: 'סיסמה שגויה' };

  return { success: true, operator: data };
}

export async function addOperator(operator: {
  name: string;
  email?: string;
  phone: string;
  unit: string;
  password: string;
}) {
  const password_hash = await bcrypt.hash(operator.password, 10);
  const { error } = await supabase.from('operators').insert({
    ...operator,
    password_hash,
    approved: true,
  });
  return { success: !error, error };
}