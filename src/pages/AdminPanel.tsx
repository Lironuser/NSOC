import { useState } from 'react';
import { addOperator } from '@/lib/auth';
import PasswordStrengthMeter, { getPasswordStrength } from '@/components/nsoc/PasswordStrengthMeter';

export default function AdminPanel() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', unit: '', password: ''
  });
  const [status, setStatus] = useState('');

  const strength = getPasswordStrength(form.password);

  const handleSubmit = async () => {
    if (strength < 63) {
      setStatus('הסיסמה חלשה מדי — נדרש לפחות 63%');
      return;
    }
    const result = await addOperator(form);
    setStatus(result.success ? 'מפעיל נוסף בהצלחה ✓' : 'שגיאה בהוספה');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4">
        <h1 className="text-primary text-2xl font-bold text-center tracking-wider">
          הוספת מפעיל
        </h1>
        {['name', 'email', 'phone', 'unit'].map((field) => (
          <input
            key={field}
            placeholder={
              field === 'name' ? 'שם מפעיל' :
              field === 'email' ? 'מייל (אופציונלי)' :
              field === 'phone' ? 'מספר טלפון' : 'יחידה'
            }
            value={form[field as keyof typeof form]}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            className="nsoc-glow-input w-full"
            dir="rtl"
          />
        ))}
        <div>
          <input
            type="password"
            placeholder="סיסמה"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="nsoc-glow-input w-full"
            dir="ltr"
          />
          {form.password && <PasswordStrengthMeter password={form.password} />}
        </div>
        <button
          onClick={handleSubmit}
          disabled={strength < 63}
          className="nsoc-btn-primary w-full tracking-widest disabled:opacity-40"
        >
          אשר והוסף מפעיל
        </button>
        {status && <p className="text-center text-sm text-primary">{status}</p>}
      </div>
    </div>
  );
}