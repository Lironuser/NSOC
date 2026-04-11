import { useState } from 'react';
import { motion } from 'framer-motion';
import TopBar from '@/components/nsoc/TopBar';
import Sidebar from '@/components/nsoc/Sidebar';
import AlertsModule from '@/components/nsoc/AlertsModule';
import AIModule from '@/components/nsoc/AIModule';
import IntelligenceModule from '@/components/nsoc/IntelligenceModule';
import OperationalMap from '@/components/nsoc/OperationalMap';
import SettingsModule from '@/components/nsoc/SettingsModule';
import AuditLogModule from '@/components/nsoc/AuditLogModule';
import { ThreatLevel } from '@/lib/mock-data';

interface DashboardProps {
  operatorName: string;
  onLogout: () => void;
}

const Dashboard = ({ operatorName, onLogout }: DashboardProps) => {
  const [activeModule, setActiveModule] = useState('alerts');
  const [threatLevel] = useState<ThreatLevel>('elevated');
  const [mapFocus, setMapFocus] = useState<{ coords: [number, number]; label: string } | null>(null);

  const renderModule = () => {
    switch (activeModule) {
      case 'alerts': return <AlertsModule />;
      case 'ai': return <AIModule />;
      case 'intel': return <IntelligenceModule operatorName={operatorName} />;
      case 'map': return <OperationalMap focusPoint={mapFocus} />;
      case 'settings': return <SettingsModule />;
      case 'logs': return <AuditLogModule operatorName={operatorName} />;
      default: return <AlertsModule />;
    }
  };

  return (
    <motion.div
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
      className="h-screen flex flex-col bg-background"
    >
      <TopBar
        operatorName={operatorName}
        threatLevel={threatLevel}
        activeModule={activeModule}
        onModuleChange={setActiveModule}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />
        <main className="flex-1 overflow-hidden">
          {renderModule()}
        </main>
      </div>
    </motion.div>
  );
};

export default Dashboard;
