

import { BrandMark } from '../../../components/BrandLogo';
import React, { useContext } from 'react';
import { UserContext } from '../../../contexts/UserContext';

interface GovtHeaderProps {
    onProfileClick: () => void;
}

const GovtHeader: React.FC<GovtHeaderProps> = ({ onProfileClick }) => {
    const { user } = useContext(UserContext);

    return (
        <header className="sticky top-0 z-20 flex items-center justify-between p-4 bg-white border-b border-ink-200 h-[65px]">
            <div className="flex items-center">
                <BrandMark size={30} className="mr-2" />
                <div>
                    <h1 className="text-lg font-bold text-slate-800">Control Center</h1>
                    <p className="text-xs font-semibold text-teal-600 -mt-1 animate-fadeInUp" style={{ animationDelay: '200ms' }}>FOR GOVERNMENT HUB</p>
                </div>
            </div>
            <button onClick={onProfileClick} className="flex items-center space-x-3 p-1 rounded-lg hover:bg-gray-200/60 transition-colors">
                <span className="text-sm font-semibold text-gray-700 hidden sm:block">{user?.name}</span>
                <img src={user?.profilePicture} alt="profile" className="w-9 h-9 rounded-full" />
            </button>
        </header>
    );
};

export default GovtHeader;
