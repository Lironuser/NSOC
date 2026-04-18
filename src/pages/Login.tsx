import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ParticleGrid from '@/components/nsoc/ParticleGrid';
import NSOCEmblem from '@/components/nsoc/NSOCEmblem';
import { loginOperator } from '@/lib/auth';


interface LoginProps {
  onLogin: (username: string) => void;
}

const Login = ({ onLogin }: LoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!username || !password) {
    setError('נא להזין שם משתמש וסיסמה');
    return;
  }
  setAuthenticating(true);
  setError('');

  const result = await loginOperator(username, password);
  
  if (!result.success) {
    setAuthenticating(false);
    setError(result.error || 'שגיאה בהתחברות');
    return;
  }

  setTimeout(() => {
    onLogin(username);
  }, 2000);
};

  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center overflow-hidden">
      <ParticleGrid />

      {/* World map background */}
      <div className="absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 500'%3E%3Cellipse cx='500' cy='250' rx='400' ry='200' fill='none' stroke='%2300d4ff' stroke-width='0.5'/%3E%3Cellipse cx='500' cy='250' rx='300' ry='150' fill='none' stroke='%2300d4ff' stroke-width='0.5'/%3E%3Cellipse cx='500' cy='250' rx='200' ry='100' fill='none' stroke='%2300d4ff' stroke-width='0.5'/%3E%3C/svg%3E")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <AnimatePresence>
        {authenticating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-background"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <div className="w-20 h-20 border-2 border-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 border-t-2 border-primary rounded-full"
                />
              </div>
              <p className="text-primary text-lg tracking-widest">AUTHENTICATING...</p>
              <p className="text-muted-foreground text-sm mt-2">מאמת זהות מפעיל</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <NSOCEmblem size={130} />
          </div>
          <h1 className="text-3xl font-bold text-primary tracking-wider mb-2">
            NSOC
          </h1>
          <p className="text-foreground text-lg" dir="rtl">מערכת בקרה לאומית</p>
          <p className="text-muted-foreground text-sm mt-1">National Security Operations Center</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="שם משתמש / Operator ID"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="nsoc-glow-input w-full text-center"
              dir="ltr"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="סיסמה / Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="nsoc-glow-input w-full text-center"
              dir="ltr"
            />
          </div>
          {error && (
            <p className="text-destructive text-sm text-center">{error}</p>
          )}
          <button
            type="submit"
            disabled={authenticating}
            className="nsoc-btn-primary scanline-hover w-full text-lg tracking-[0.3em] uppercase"
          >
            AUTHENTICATE
          </button>
        </form>

        <p className="text-muted-foreground text-xs text-center mt-8 tracking-wider">
          CLASSIFICATION: TOP SECRET // ISRAEL // LIRON
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
