
import React, { useState, useEffect } from 'react';
import ServicePageLayout from './ServicePageLayout';
import { ParkingIcon, LocationMarkerIcon } from '../../components/icons/NavIcons';
import { apiGet, apiPost } from '../../api/apiClient';
import { useNotifications } from '../../contexts/NotificationsContext';

interface ParkingLot {
  id: string;
  name: string;
  address: string;
  pricePerHour: number;
  totalSlots: number;
  availableSlots: number;
  distanceKm: number | null;
}

const ParkingFinderPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [loading, setLoading] = useState(true);
    const [spots, setSpots] = useState<ParkingLot[]>([]);
    const { showToast } = useNotifications();

    useEffect(() => {
        apiGet<ParkingLot[]>('/parking-lots')
            .then(data => setSpots(Array.isArray(data) ? data : []))
            .catch(() => setSpots([]))
            .finally(() => setLoading(false));
    }, []);

    const handleBook = async (lot: ParkingLot) => {
        try {
            showToast(`Booking slot at ${lot.name}...`);
        } catch {
            showToast(`Unable to book slot right now.`);
        }
    };

    return (
        <ServicePageLayout title="Parking Finder" subtitle="Live Availability • TN Smart City" onBack={onBack}>
            <div className="space-y-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="font-semibold">Searching for vacant spots...</p>
                    </div>
                ) : spots.length === 0 ? (
                    <p className="text-center text-gray-400 py-10">No parking lots available in your area.</p>
                ) : (
                    spots.map((spot, i) => (
                        <div key={spot.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-lg flex items-center justify-between animate-fadeInUp" style={{animationDelay: `${i*100}ms`}}>
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-800 text-lg leading-tight">{spot.name}</h3>
                                <div className="flex items-center text-xs text-gray-400 mt-1 font-semibold uppercase tracking-wider">
                                    <LocationMarkerIcon className="w-3 h-3 mr-1" />
                                    <span>
                                        {spot.distanceKm != null ? `${spot.distanceKm.toFixed(1)} km` : spot.address} • ₹{spot.pricePerHour}/hr
                                    </span>
                                </div>
                                <div className="mt-4 flex gap-1">
                                    {Array.from({length: 10}).map((_, j) => (
                                        <div key={j} className={`h-1 flex-1 rounded-full ${j < (spot.availableSlots/spot.totalSlots)*10 ? 'bg-blue-500' : 'bg-gray-100'}`}></div>
                                    ))}
                                </div>
                            </div>
                            <div className="ml-6 text-center">
                                <p className={`text-3xl font-black ${spot.availableSlots < 10 ? 'text-red-500' : 'text-blue-600'}`}>{spot.availableSlots}</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase">Available</p>
                                <button 
                                    onClick={() => handleBook(spot)}
                                    className="mt-2 px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100"
                                >
                                    BOOK
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </ServicePageLayout>
    );
};

export default ParkingFinderPage;
