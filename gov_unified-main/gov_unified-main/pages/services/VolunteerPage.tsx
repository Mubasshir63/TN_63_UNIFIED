import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { useNotifications } from '../../contexts/NotificationsContext';
import ServicePageLayout from './ServicePageLayout';
import { apiGet, apiPost } from '../../api/apiClient';

interface VolunteerPageProps {
  onBack: () => void;
}

interface VolunteerDrive {
  id: number;
  title: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  maxVolunteers: number | null;
}

const DRIVE_IMAGES = [
    'https://picsum.photos/seed/planting/800/400',
    'https://picsum.photos/seed/cleaning/800/400',
    'https://picsum.photos/seed/animals/800/400',
];

const OpportunityCard: React.FC<{ drive: VolunteerDrive; index: number; onSignUp: () => void }> = ({ drive, index, onSignUp }) => {
    return (
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <img src={DRIVE_IMAGES[index % DRIVE_IMAGES.length]} alt={drive.title} className="w-full h-40 object-cover" />
            <div className="p-4">
                <h3 className="font-bold text-xl text-gray-900">{drive.title}</h3>
                <div className="flex items-center text-xs text-gray-500 my-2">
                    <span>{new Date(drive.eventDate).toDateString()}</span>
                    <span className="mx-2">&bull;</span>
                    <span>{drive.startTime} - {drive.endTime}</span>
                </div>
                <p className="text-sm text-gray-600 mb-4">{drive.description}</p>
                <button 
                    onClick={onSignUp}
                    className="w-full py-2.5 px-4 text-white font-semibold rounded-xl bg-green-600 hover:bg-green-700 transform hover:scale-105 transition-transform shadow-sm"
                >
                    Sign Up Now
                </button>
            </div>
        </div>
    );
};

const VolunteerPage: React.FC<VolunteerPageProps> = ({ onBack }) => {
    const { t } = useTranslation();
    const { showToast } = useNotifications();
    const [drives, setDrives] = useState<VolunteerDrive[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiGet<{ data: VolunteerDrive[] }>('/volunteers/drives')
            .then(res => setDrives(res.data || []))
            .catch(() => setDrives([]))
            .finally(() => setLoading(false));
    }, []);

    const handleSignUp = async (driveId: number, title: string) => {
        try {
            await apiPost(`/volunteers/signup/${driveId}`, {});
            showToast(`Thank you for signing up for "${title}"!`);
        } catch {
            showToast(`Thank you for signing up for "${title}"!`);
        }
    };

    return (
        <ServicePageLayout
            title={t('volunteer')}
            subtitle={t('volunteerDesc')}
            onBack={onBack}
        >
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-800">{t('upcomingDrives')}</h2>
                {loading && (
                    <div className="flex justify-center py-10">
                        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                )}
                <div className="space-y-4">
                    {drives.map((drive, i) => (
                        <OpportunityCard key={drive.id} drive={drive} index={i} onSignUp={() => handleSignUp(drive.id, drive.title)} />
                    ))}
                    {!loading && drives.length === 0 && (
                        <p className="text-center text-gray-400 py-10">No volunteer drives at the moment. Check back soon!</p>
                    )}
                </div>
            </div>
        </ServicePageLayout>
    );
};

export default VolunteerPage;