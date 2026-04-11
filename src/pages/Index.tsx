import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Login from './Login';
import Dashboard from './Dashboard';

const Index = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [operatorName, setOperatorName] = useState('');

  const handleLogin = (username: string) => {
    setOperatorName(username);
    setAuthenticated(true);
  };

  return (
    <AnimatePresence mode="wait">
      {!authenticated ? (
        <Login key="login" onLogin={handleLogin} />
      ) : (
        <Dashboard key="dashboard" operatorName={operatorName} onLogout={() => setAuthenticated(false)} />
      )}
    </AnimatePresence>
  );
};

export default Index;
