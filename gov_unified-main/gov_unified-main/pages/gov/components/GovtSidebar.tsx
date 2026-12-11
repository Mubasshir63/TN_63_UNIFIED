import { EmojiIcon } from '../../../components/icons/EmojiIcon';
import React, { useContext } from 'react';
import { UserContext } from '../../../contexts/UserContext';
import { GovtView } from '../../../types';
import { TN_MINISTRIES } from '../../../data/tnMinistriesData';
import { 
    HomeIcon, MyReportsIcon, MapIcon, SOSIcon, LogoutIcon, ChartBarIcon, UsersIcon, MegaphoneIcon, DataFlowIcon,
    CCTVIcon, LockClosedIcon, KeyIcon
} from '../../../components/icons/NavIcons';
import type { SOSAlert } from '../../../types';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  alertCount?: number;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, onClick, alertCount }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full px-3 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 relative ${
        isActive
          ? 'bg-teal-600 text-white shadow-md'
          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
      }`}
    >
      <div className="w-5 h-5 mr-3 flex-shrink-0">{icon}</div>
      <span className="truncate">{label}</span>
      {alertCount && alertCount > 0 ? (
         <span className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
            {alertCount}
        </span>
      ) : null}
    </button>
  );
};

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
    <h3 className="px-3 pt-4 pb-1.5 text-[10px] font-black uppercase text-teal-400 tracking-wider">{title}</h3>
);

const GovtSidebar: React.FC<{ activeView: GovtView; setActiveView: (view: GovtView) => void; alerts: SOSAlert[] }> = ({ activeView, setActiveView, alerts }) => {
    const { user, logout } = useContext(UserContext);
    const activeAlerts = alerts.filter(a => a.status === 'Active').length;
    
    const mainNav = [
        { id: 'control-room', label: 'Command Control Room', icon: <HomeIcon /> },
        { id: 'issues', label: 'Citizen Grievance Tracker', icon: <MyReportsIcon className="w-5 h-5"/> },
        { id: 'tn-departments', label: 'All 34 State Ministries', icon: <span className="text-base">🏛️</span> },
        { id: 'cctv-grid', label: 'State CCTV Grid', icon: <CCTVIcon /> },
        { id: 'sos', label: 'Emergency SOS Alerts', icon: <SOSIcon />, alertCount: activeAlerts },
        { id: 'map', label: 'GIS Command Map', icon: <MapIcon /> },
    ];

    const systemNav = [
        { id: 'cyber-crime', label: 'Cyber Crime Unit', icon: <LockClosedIcon className="w-5 h-5" /> },
        { id: 'analytics', label: 'State Analytics', icon: <ChartBarIcon /> },
        { id: 'team', label: 'Officer Team Mgmt', icon: <UsersIcon /> },
        { id: 'communications', label: 'Public Bulletins', icon: <MegaphoneIcon /> },
        { id: 'dataflow', label: 'e-Sevai Data Flow', icon: <DataFlowIcon /> },
        ...(user?.govRole === 'ADMIN' || user?.govRole === 'OWNER' ? [{ id: 'officials', label: 'Government Logins', icon: <KeyIcon /> }] : []),
        { id: 'administration', label: 'System Admin', icon: <KeyIcon /> },
    ];
    
    return (
        <aside className="hidden md:flex w-64 bg-slate-950 text-white flex-col flex-shrink-0 shadow-2xl h-dvh border-r border-slate-800/80">
            <div className="h-[65px] border-b border-slate-800/80 flex items-center px-4">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-teal-500 text-slate-950 flex items-center justify-center font-black text-sm shadow-md">
                        TN
                    </div>
                    <div>
                        <h1 className="text-base font-black text-white leading-none">UNIFIED</h1>
                        <p className="text-[10px] font-bold text-teal-400 mt-0.5 uppercase tracking-wider">Govt. Command Hub</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 p-2 space-y-1 overflow-y-auto no-scrollbar">
                <SectionHeader title="Main Command" />
                {mainNav.map(item => (
                    <NavItem 
                        key={item.id} 
                        label={item.label}
                        icon={item.icon}
                        isActive={activeView === item.id}
                        onClick={() => setActiveView(item.id as GovtView)}
                        alertCount={item.alertCount}
                    />
                ))}

                <SectionHeader title={`State Ministries (${TN_MINISTRIES.length})`} />
                {TN_MINISTRIES.map(min => (
                    <NavItem
                        key={min.id}
                        label={min.name}
                        icon={<EmojiIcon emoji={min.icon} className="w-4 h-4" />}
                        isActive={activeView === min.id}
                        onClick={() => setActiveView(min.id as GovtView)}
                    />
                ))}

                <SectionHeader title="System & Analytics" />
                {systemNav.map(item => (
                    <NavItem 
                        key={item.id} 
                        label={item.label}
                        icon={item.icon}
                        isActive={activeView === item.id}
                        onClick={() => setActiveView(item.id as GovtView)}
                    />
                ))}
            </nav>

            <div className="p-3 border-t border-slate-800/80 bg-slate-900/50">
                <button onClick={() => setActiveView('profile')} className="w-full flex items-center space-x-3 mb-3 p-2 rounded-xl hover:bg-slate-800 transition-colors">
                     <img src={user?.profilePicture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'} alt={user?.name} className="w-9 h-9 rounded-full border-2 border-teal-500" />
                     <div className="text-left overflow-hidden">
                         <p className="font-bold text-xs text-white truncate">{user?.name || 'Officer'}</p>
                         <p className="text-[10px] text-teal-400 truncate">State Control Room Officer</p>
                     </div>
                </button>
                 <button onClick={logout} className="w-full flex items-center justify-center px-3 py-2 text-xs font-bold bg-slate-800 text-slate-300 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm">
                     <LogoutIcon className="w-4 h-4 mr-2" />
                     Sign Out Hub
                 </button>
            </div>
        </aside>
    );
};

export default GovtSidebar;
