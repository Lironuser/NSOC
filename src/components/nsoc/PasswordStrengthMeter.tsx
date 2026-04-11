interface Props {
  password: string;
}

function getStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 15;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^A-Za-z0-9]/.test(password)) score += 20;
  if (password.length >= 16) score += 15;
  return Math.min(score, 100);
}

export function getPasswordStrength(password: string) {
  return getStrength(password);
}

export default function PasswordStrengthMeter({ password }: Props) {
  const strength = getStrength(password);
  const color = strength < 40 ? '#ef4444' : strength < 63 ? '#f59e0b' : '#00d4ff';
  const label = strength < 40 ? 'חלשה' : strength < 63 ? 'בינונית' : strength < 80 ? 'חזקה' : 'חזקה מאוד';

  return (
    <div className="w-full mt-1">
      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${strength}%`, backgroundColor: color }}
        />
      </div>
      <p className="text-xs mt-1 text-right" style={{ color }}>
        חוזק סיסמה: {label} ({strength}%)
      </p>
    </div>
  );
}