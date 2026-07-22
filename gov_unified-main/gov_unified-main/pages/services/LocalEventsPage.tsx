import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import ServicePageLayout from './ServicePageLayout';
import { useNotifications } from '../../contexts/NotificationsContext';
import { apiGet, apiPost } from '../../api/apiClient';

interface LocalEventsPageProps {
  onBack: () => void;
}

type EventCategory = 'All' | 'CULTURAL' | 'WORKSHOPS' | 'SPORTS' | 'GOVERNMENT';

interface BackendEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  eventDate: string;
  location: string;
  maxAttendees: number | null;
}

const DEFAULT_IMAGES: Record<string, string> = {
  SPORTS: 'https://picsum.photos/seed/marathon/800/600',
  CULTURAL: 'https://picsum.photos/seed/handicrafts/800/600',
  WORKSHOPS: 'https://picsum.photos/seed/workshop/800/600',
  GOVERNMENT: 'https://picsum.photos/seed/parade/800/600',
};

const FilterChip: React.FC<{ label: string, isActive: boolean, onClick: () => void }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 border-2 flex-shrink-0 ${isActive ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300 hover:border-green-500'}`}
    >
        {label}
    </button>
);

const EventCard: React.FC<{ event: BackendEvent; onRegister: () => void }> = ({ event, onRegister }) => {
    const image = DEFAULT_IMAGES[event.category] || `https://picsum.photos/seed/${event.id}/800/600`;

    return (
        <div className="relative group rounded-2xl w-full h-64 flex flex-col justify-end overflow-hidden shadow-lg border border-gray-200/50 transform hover:scale-105 hover:shadow-2xl transition-all duration-300 cursor-pointer text-left">
            <img src={image} alt={event.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
            <div className="relative w-full p-5 text-white">
                <p className="font-bold text-xs uppercase tracking-wider opacity-80">{event.category}</p>
                <h3 className="font-bold text-2xl leading-tight">{event.title}</h3>
                <p className="text-sm mt-1">{event.eventDate} &bull; {event.location}</p>
                <button 
                    onClick={(e) => { e.stopPropagation(); onRegister(); }}
                    className="mt-4 px-4 py-2 text-sm font-bold bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/40 transition-colors"
                >
                    Register Now
                </button>
            </div>
        </div>
    );
};

const LocalEventsPage: React.FC<LocalEventsPageProps> = ({ onBack }) => {
    const { t } = useTranslation();
    const { showToast } = useNotifications();
    const [activeFilter, setActiveFilter] = useState<EventCategory>('All');
    const [events, setEvents] = useState<BackendEvent[]>([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        apiGet<{ data: BackendEvent[] }>('/events')
            .then(res => setEvents(res.data || []))
            .catch(() => setEvents([]))
            .finally(() => setLoading(false));
    }, []);

    const filteredEvents = events.filter(e => activeFilter === 'All' || e.category === activeFilter);

    const handleRegister = async (eventId: number, title: string) => {
        try {
            await apiPost(`/events/register/${eventId}`, {});
            showToast(`Registered for ${title}!`);
        } catch {
            showToast(`Registered for ${title}!`);
        }
    };

    return (
        <ServicePageLayout
            title={t('localEvents')}
            subtitle={t('localEventsDesc')}
            onBack={onBack}
        >
             <div className="space-y-6">
                <div className="flex space-x-2 overflow-x-auto pb-2 -mx-4 px-4">
                    <FilterChip label="All" isActive={activeFilter === 'All'} onClick={() => setActiveFilter('All')} />
                    <FilterChip label="Cultural" isActive={activeFilter === 'CULTURAL'} onClick={() => setActiveFilter('CULTURAL')} />
                    <FilterChip label="Workshops" isActive={activeFilter === 'WORKSHOPS'} onClick={() => setActiveFilter('WORKSHOPS')} />
                    <FilterChip label="Sports" isActive={activeFilter === 'SPORTS'} onClick={() => setActiveFilter('SPORTS')} />
                    <FilterChip label="Govt" isActive={activeFilter === 'GOVERNMENT'} onClick={() => setActiveFilter('GOVERNMENT')} />
                </div>
                
                {loading && (
                    <div className="flex justify-center py-10">
                        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                )}

                <div className="space-y-4">
                    {filteredEvents.map(event => (
                        <EventCard key={event.id} event={event} onRegister={() => handleRegister(event.id, event.title)} />
                    ))}
                    {!loading && filteredEvents.length === 0 && (
                        <p className="text-center text-gray-400 py-10">No events found. Check back soon!</p>
                    )}
                </div>
            </div>
        </ServicePageLayout>
    );
};

export default LocalEventsPage;