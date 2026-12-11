import React from 'react';
import { Page } from '../types';
import { HomeIcon, ServicesIcon, MapIcon, ReportIcon, ProfileIcon } from './icons/NavIcons';
import { useTranslation } from '../hooks/useTranslation';

interface BottomNavProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const NavItem: React.FC<{
  page: Page;
  label: string;
  Icon: React.ElementType<{ isActive?: boolean, className?: string }>;
  isActive: boolean;
  onClick: () => void;
  isCenter?: boolean;
  id?: string;
}> = ({ page, label, Icon, isActive, onClick, isCenter = false, id }) => {
  
  const activeClasses = "text-crimson-600";
  const inactiveClasses = "text-gray-500 hover:text-brand-600";
  const centerActiveGlow = "shadow-[0_0_20px_rgba(34,197,94,0.7)]";

  if (isCenter) {
    return (
      <button 
        id={id}
        onClick={onClick}
        aria-label={label}
        className={`relative flex items-center justify-center -mt-10 rounded-full bg-white h-16 w-16 transition-all duration-300 transform hover:scale-110 ${isActive ? centerActiveGlow : 'shadow-md'}`}
      >
        <div className={`flex items-center justify-center h-14 w-14 rounded-full bg-gradient-to-tr from-crimson-500 to-crimson-600`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </button>
    );
  }
  
  return (
    <button id={id} onClick={onClick} className={`flex-1 flex flex-col items-center justify-center space-y-1 transition-colors duration-200 relative ${isActive ? activeClasses : inactiveClasses}`}>
      <div className={`absolute -top-1.5 h-1 w-8 rounded-full bg-primary-600 transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}></div>
      <Icon isActive={isActive} className={`w-6 h-6 transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`} />
      <span className={`text-xs font-medium ${isActive ? 'font-bold' : ''}`}>{label}</span>
    </button>
  );
};

// TN Gov Icon — government building symbol
const TNGovIcon: React.FC<{ isActive?: boolean; className?: string }> = ({ isActive, className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21h18" />
    <path d="M5 21V10l7-7 7 7v11" />
    <rect x="9" y="14" width="2" height="3" rx="0.5" fill={isActive ? 'currentColor' : 'none'} />
    <rect x="13" y="14" width="2" height="3" rx="0.5" fill={isActive ? 'currentColor' : 'none'} />
    <path d="M2 10h20" />
  </svg>
);

const BottomNav: React.FC<BottomNavProps> = ({ currentPage, setCurrentPage }) => {
  const { t } = useTranslation();
  
  const navItems = [
    { page: Page.Home, label: t('home'), Icon: HomeIcon, id: 'home-nav-item' },
    { page: Page.Services, label: t('services'), Icon: ServicesIcon, id: 'services-nav-item' },
    { page: Page.Map, label: t('mapView'), Icon: MapIcon, isCenter: true, id: 'map-nav-item' },
    { page: Page.TNGov, label: 'TN Gov', Icon: TNGovIcon, id: 'tngov-nav-item' },
    { page: Page.Profile, label: t('profile'), Icon: ProfileIcon, id: 'profile-nav-item' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] flex items-center justify-around z-50">
      {navItems.map((item) => (
        <NavItem
          key={item.page}
          {...item}
          isActive={currentPage === item.page}
          onClick={() => setCurrentPage(item.page)}
        />
      ))}
    </div>
  );
};

export default BottomNav;