import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { Page } from '../types';
import { PHOTOS } from '../data/photos';
import {
    NewReportIcon, MedicalHelpIcon, WaterPowerIcon, TransportIcon, ComplaintIcon, GovtPortalsIcon, DownloadIcon,
    DocumentTextIcon, UserCircleIcon, BloodBankIcon, HeartIcon, AmbulanceIcon, PayBillsIcon, ParkingIcon,
    WasteTrackerIcon, NewConnectionIcon, LocalEventsIcon, VolunteerIcon, HomeIcon,
    UsersIcon, SchemeIcon, LegalHelpIcon, KeyIcon, ShieldCheckIcon, PregnantWomanIcon
} from '../components/icons/NavIcons';

// High-fidelity service data with matching images
const services = [
    // Featured
    { key: 'fileNewReport', nameKey: 'fileNewReport', categoryKey: 'govt', image: PHOTOS['svc-filereport'], featured: true, icon: <NewReportIcon /> },
    { key: 'medicalHelp', nameKey: 'medicalHelp', categoryKey: 'medical', image: PHOTOS['svc-medicalhelp'], featured: true, icon: <MedicalHelpIcon /> },
    { key: 'momsCare', nameKey: "momsCare", categoryKey: 'medical', image: PHOTOS['svc-momscare'], featured: true, icon: <PregnantWomanIcon /> },
    { key: 'waterPower', nameKey: 'waterPower', categoryKey: 'utilities', image: PHOTOS['svc-waterpower'], featured: true, icon: <WaterPowerIcon /> },
    
    // Govt
    { key: 'cyberSafety', nameKey: 'cyberSafety', categoryKey: 'govt', image: PHOTOS['svc-cybersafety'], icon: <ShieldCheckIcon /> },
    { key: 'govtSchemes', nameKey: 'govtSchemes', categoryKey: 'govt', image: PHOTOS['svc-govtschemes'], icon: <SchemeIcon /> },
    { key: 'legalHelp', nameKey: 'legalHelp', categoryKey: 'govt', image: PHOTOS['svc-legalhelp'], icon: <LegalHelpIcon /> },
    { key: 'complaintRegistration', nameKey: 'complaintRegistration', categoryKey: 'govt', image: PHOTOS['svc-complaint'], icon: <ComplaintIcon /> },
    { key: 'govtPortals', nameKey: 'govtPortals', categoryKey: 'govt', image: PHOTOS['svc-govtportals'], icon: <GovtPortalsIcon /> },
    { key: 'downloadCenter', nameKey: 'downloadCenter', categoryKey: 'govt', image: PHOTOS['svc-download'], icon: <DownloadIcon /> },
    { key: 'aadhaarServices', nameKey: 'aadhaarServices', categoryKey: 'govt', image: PHOTOS['svc-aadhaar'], icon: <UserCircleIcon /> },
    { key: 'passportSeva', nameKey: 'passportSeva', categoryKey: 'govt', image: PHOTOS['svc-passport'], icon: <DocumentTextIcon /> },
    { key: 'digitalLocker', nameKey: 'digitalLocker', categoryKey: 'govt', image: PHOTOS['svc-digitallocker'], icon: <KeyIcon /> },
    
    // Medical
    { key: 'findBloodBanks', nameKey: 'findBloodBanks', categoryKey: 'medical', image: PHOTOS['svc-bloodbank'], icon: <BloodBankIcon /> },
    { key: 'bookVaccination', nameKey: 'bookVaccination', categoryKey: 'medical', image: PHOTOS['svc-vaccination'], icon: <HeartIcon /> },
    { key: 'emergencyAmbulance', nameKey: 'emergencyAmbulance', categoryKey: 'medical', image: PHOTOS['svc-ambulance'], icon: <AmbulanceIcon /> },
      
    // Transport
    { key: 'transportInfo', nameKey: 'transportInfo', categoryKey: 'transport', image: PHOTOS['svc-transport'], icon: <TransportIcon /> },
    { key: 'metroCardRecharge', nameKey: 'metroCardRecharge', categoryKey: 'transport', image: PHOTOS['svc-metro'], icon: <PayBillsIcon /> },
    { key: 'parkingFinder', nameKey: 'parkingFinder', categoryKey: 'transport', image: PHOTOS['svc-parking'], icon: <ParkingIcon /> },
    
    // Utilities
    { key: 'wasteTracker', nameKey: 'wasteTracker', categoryKey: 'utilities', image: PHOTOS['svc-waste'], icon: <WasteTrackerIcon /> },
    { key: 'newConnection', nameKey: 'newConnection', categoryKey: 'utilities', image: PHOTOS['svc-newconnection'], icon: <NewConnectionIcon /> },
    
    // Community
    { key: 'localEvents', nameKey: 'localEvents', categoryKey: 'community', image: PHOTOS['svc-events'], icon: <LocalEventsIcon /> },
    { key: 'reminders', nameKey: 'reminders', categoryKey: 'govt', image: PHOTOS['svc-reminders'], featured: true, icon: <PayBillsIcon /> },
    { key: 'neighbourhood', nameKey: 'neighbourhood', categoryKey: 'community', image: PHOTOS['svc-neighbourhood'], featured: true, icon: <UsersIcon /> },
    { key: 'volunteer', nameKey: 'volunteer', categoryKey: 'community', image: PHOTOS['svc-volunteer'], icon: <VolunteerIcon /> },
    { key: 'communityCenters', nameKey: 'communityCenters', categoryKey: 'community', image: PHOTOS['svc-community'], icon: <HomeIcon isActive /> },

    // Housing
    { key: 'propertyTax', nameKey: 'propertyTax', categoryKey: 'housing', image: PHOTOS['svc-propertytax'], icon: <PayBillsIcon /> },
    { key: 'landRecords', nameKey: 'landRecords', categoryKey: 'housing', image: PHOTOS['svc-landrecords'], icon: <DocumentTextIcon /> },

    // Education
    { key: 'schoolAdmissions', nameKey: 'schoolAdmissions', categoryKey: 'education', image: PHOTOS['svc-schools'], icon: <GovtPortalsIcon /> },
    { key: 'publicLibraries', nameKey: 'publicLibraries', categoryKey: 'education', image: PHOTOS['svc-library'], icon: <GovtPortalsIcon /> },
];

const categories = [
    { key: 'govt', nameKey: 'govt' },
    { key: 'medical', nameKey: 'medical' },
    { key: 'transport', nameKey: 'transport' },
    { key: 'utilities', nameKey: 'utilities' },
    { key: 'community', nameKey: 'community' },
    { key: 'housing', nameKey: 'housing' },
    { key: 'education', nameKey: 'education' },
];

interface ServicesPageProps {
  onSelectService: (serviceKey: string) => void;
  setCurrentPage: (page: Page) => void;
  searchQuery: string;
}

const CategoryChip: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button onClick={onClick} className={`px-5 py-2.5 rounded-full font-bold text-[11px] uppercase tracking-widest whitespace-nowrap transition-all duration-300 border transform hover:scale-105 ${isActive ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-gray-700 border-gray-200 hover:border-teal-500'}`}>
        {label}
    </button>
);

const ServiceImageCard: React.FC<{ service: typeof services[0]; onClick: () => void; t: (key: any) => string; }> = ({ service, onClick, t }) => (
    <button onClick={onClick} className="relative w-full aspect-[4/5] rounded-3xl overflow-hidden group shadow-lg bg-gradient-to-br from-crimson-600 to-crimson-900 transform hover:-translate-y-1 transition-all duration-300">
        <img src={service.image} alt={t(service.nameKey as any)} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
        <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md rounded-xl p-2 border border-white/30 text-white shadow-xl">
            {React.cloneElement(service.icon as React.ReactElement, { className: "w-5 h-5" })}
        </div>
        <div className="absolute bottom-4 left-4 right-4 text-left">
            <h3 className="font-black text-white text-sm leading-tight uppercase tracking-tight drop-shadow-md">{t(service.nameKey as any)}</h3>
            <p className="text-[9px] text-teal-400 font-black uppercase tracking-widest mt-1">Official Portal</p>
        </div>
    </button>
);

const ServicesPage: React.FC<ServicesPageProps> = ({ onSelectService, setCurrentPage, searchQuery }) => {
    const { t } = useTranslation();
    const [activeCategory, setActiveCategory] = useState('all');
    const rootRef = useRef<HTMLDivElement>(null);

    // Choosing a category (or searching) always starts the list from the top,
    // so the page never opens already scrolled to the bottom.
    useEffect(() => {
        const scroller = rootRef.current?.closest('main') as HTMLElement | null;
        scroller?.scrollTo({ top: 0 });
    }, [activeCategory, searchQuery]);

    const handleCardClick = (serviceKey: string) => {
        if (serviceKey === 'fileNewReport') {
            setCurrentPage(Page.Report);
        } else {
            onSelectService(serviceKey);
        }
    };
    
    const lowerCaseQuery = searchQuery.toLowerCase();

    const filteredServices = useMemo(() => services.filter(service => {
        const name = t(service.nameKey as any);
        const matchesSearch = !searchQuery || name.toLowerCase().includes(lowerCaseQuery);
        return matchesSearch;
    }), [searchQuery, t, lowerCaseQuery]);

    const serviceCategories = useMemo(() => categories.map(cat => ({
        ...cat,
        services: filteredServices.filter(s => s.categoryKey === cat.key)
    })).filter(cat => cat.services.length > 0), [filteredServices]);

    const displayCategories = activeCategory === 'all' ? serviceCategories : serviceCategories.filter(c => c.key === activeCategory);

    return (
        <div ref={rootRef} className="bg-slate-50 text-gray-800 min-h-full pb-24" style={{ overflowAnchor: 'none' }}>
            <div className="p-4 sticky top-0 bg-slate-50/80 backdrop-blur-md z-10 border-b border-gray-200/50">
                <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
                     <button onClick={() => setActiveCategory('all')} className={`flex-shrink-0 px-5 py-2.5 rounded-full font-bold text-[11px] uppercase tracking-widest transition-all duration-300 border transform hover:scale-105 ${activeCategory === 'all' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-gray-700 border-gray-200 hover:border-teal-500'}`}>
                        {t('all')}
                    </button>
                    {categories.map(cat => (
                        <CategoryChip 
                            key={cat.key} 
                            label={t(cat.nameKey as any)} 
                            isActive={activeCategory === cat.key} 
                            onClick={() => setActiveCategory(cat.key)}
                        />
                    ))}
                </div>
            </div>

            <div className="p-4 pt-6">
                {filteredServices.length === 0 && searchQuery ? (
                     <div className="text-center py-20 text-gray-500">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                        <h2 className="text-xl font-bold mb-2">{t('noResultsFound')}</h2>
                        <p className="text-sm px-10">{t('noResultsMatch', { query: searchQuery })}</p>
                    </div>
                ) : (
                    <div className="space-y-12">
                        {displayCategories.map(category => (
                             <section key={category.key} className="space-y-5">
                                <h2 className="text-xl font-black text-slate-900 px-1 tracking-tight flex items-center">
                                    <span className="w-1.5 h-6 bg-teal-500 rounded-full mr-3"></span>
                                    {t(category.nameKey as any)} Services
                                </h2>
                                <div className="grid grid-cols-2 gap-4">
                                    {category.services.map(service => (
                                        <ServiceImageCard key={service.key} service={service} onClick={() => handleCardClick(service.key)} t={t} />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ServicesPage;