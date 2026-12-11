import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import ServicePageLayout from './ServicePageLayout';
import { useNotifications } from '../../contexts/NotificationsContext';
import { apiGet, apiPost } from '../../api/apiClient';

interface CommunityCentersPageProps {
  onBack: () => void;
}

interface CommunityCenter {
  id: string;
  name: string;
  description: string;
  capacity: number;
  pricePerDay: number;
}

const CenterCard: React.FC<{ center: CommunityCenter; onBook: () => void }> = ({ center, onBook }) => {
    return (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800">{center.name}</h3>
            {center.description && <p className="text-xs text-gray-500 mt-1">{center.description}</p>}
            <div className="text-sm text-gray-500 my-2">
                <span>Capacity: {center.capacity}</span>
                <span className="mx-2">&bull;</span>
                <span>₹{center.pricePerDay.toLocaleString()} / day</span>
            </div>
            <button onClick={onBook} className="w-full mt-2 py-2 px-3 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
                Book Now
            </button>
        </div>
    );
};

const CommunityCentersPage: React.FC<CommunityCentersPageProps> = ({ onBack }) => {
    const { t } = useTranslation();
    const { showToast } = useNotifications();
    const [centers, setCenters] = useState<CommunityCenter[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiGet<CommunityCenter[]>('/community-centers')
            .then(data => setCenters(Array.isArray(data) ? data : []))
            .catch(() => setCenters([]))
            .finally(() => setLoading(false));
    }, []);

    const handleBook = async (center: CommunityCenter) => {
        try {
            const today = new Date();
            const nextWeek = new Date(today);
            nextWeek.setDate(today.getDate() + 7);

            await apiPost('/community-center-bookings', {
                communityCenterId: center.id,
                startDate: today.toISOString(),
                endDate: nextWeek.toISOString(),
            });
            showToast(`Booking request for ${center.name} submitted!`);
        } catch {
            showToast(`Opening booking for ${center.name}`);
        }
    };

    return (
        <ServicePageLayout title={t('communityCenters')} subtitle={t('communityCentersDesc')} onBack={onBack}>
            {loading && (
                <div className="flex justify-center py-10">
                    <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
            )}
            <div className="space-y-3">
                {centers.map(center => (
                    <CenterCard key={center.id} center={center} onBook={() => handleBook(center)} />
                ))}
                {!loading && centers.length === 0 && (
                    <p className="text-center text-gray-400 py-10">No community centers available.</p>
                )}
            </div>
        </ServicePageLayout>
    );
};

export default CommunityCentersPage;
