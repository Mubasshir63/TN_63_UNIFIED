import { 
    DetailedReport, SOSAlert, User, ReportStatus, 
    Announcement, LocationData
} from '../types';

interface UnifiedDatabase {
    users: User[];
    reports: DetailedReport[];
    sos: SOSAlert[];
    announcements: Announcement[];
}

const DB_KEY = 'UNIFIED_TN_CORE_V1';
const BACKEND_URL = 'http://localhost:5000/api';

/** Map backend DB user fields to frontend User type */
function mapBackendUser(backendUser: any): User {
    return {
        ...backendUser,
        name: backendUser.full_name || backendUser.name || 'Unknown',
        phone: backendUser.mobile_number || backendUser.phone || '',
        aadhaar: backendUser.aadhar_number || backendUser.aadhaar || '',
        email: backendUser.email || `${backendUser.mobile_number}@unified.user`,
        profilePicture: backendUser.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${backendUser.full_name || backendUser.name}`,
        location: backendUser.location || {
            country: 'India',
            state: backendUser.state || 'Tamil Nadu',
            district: backendUser.district || 'Chennai',
            coords: { lat: 13.0827, lng: 80.2707 }
        },
        role: backendUser.role === 'official' || backendUser.role === 'ADMIN' || backendUser.role === 'OWNER' ? 'official' : 'citizen',
    };
}

class BackendCore {
    private db: UnifiedDatabase;
    private listeners: Array<(event: string, data: any) => void> = [];
    private syncChannel: BroadcastChannel;

    constructor() {
        this.syncChannel = new BroadcastChannel('unified_stealth_sync');
        const stored = localStorage.getItem(DB_KEY);
        
        this.db = stored ? JSON.parse(stored) : {
            users: [],
            reports: [],
            sos: [],
            announcements: [
                { id: 1, title: 'Tamil Nadu Smart Network Active', content: 'Connecting 38 districts in real-time.', source: 'Command Center', timestamp: new Date().toISOString(), status: ReportStatus.Resolved }
            ]
        };

        this.syncChannel.onmessage = (event) => {
            if (event.data.type === 'SYNC') {
                this.db = event.data.payload;
                this.broadcastLocal('CLOUD_SYNC', this.db);
            }
        };

        this.ensureOfficialAccounts();
    }

    private ensureOfficialAccounts() {
        const officials = [
            { name: 'MUBASSHIR', email: 'mubasshir.mohamed@gov.in' },
            { name: 'HISHAM', email: 'hisham.mohamed@gov.in' }
        ];
        officials.forEach(off => {
            if (!this.db.users.find(u => u.email === off.email)) {
                this.db.users.push({
                    name: off.name, email: off.email, phone: '9999988888',
                    aadhaar: '123456781234', password: 'unified',
                    profilePicture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${off.name}`,
                    role: 'official',
                    location: { country: 'India', state: 'Tamil Nadu', district: 'Chennai', coords: { lat: 13.0827, lng: 80.2707 } }
                });
            }
        });
        this.persist();
    }

    private persist() {
        localStorage.setItem(DB_KEY, JSON.stringify(this.db));
        this.syncChannel.postMessage({ type: 'SYNC', payload: this.db });
    }

    private broadcastLocal(event: string, data: any) {
        this.listeners.forEach(l => l(event, data));
    }

    public subscribe(callback: (event: string, data: any) => void) {
        this.listeners.push(callback);
        return () => { this.listeners = this.listeners.filter(l => l !== callback); };
    }

    // ── Authentication ───────────────────────────────────────

    public async login(id: string, pw: string, role: 'citizen' | 'official'): Promise<User | null> {
        try {
            const response = await fetch(`${BACKEND_URL}/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier: id, password: pw }),
            });
            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('UNIFIED_JWT_TOKEN', data.token);
                const mappedUser = mapBackendUser(data.user);
                // Filter by role if needed
                if (role === 'official' && mappedUser.role !== 'official') {
                    return null;
                }
                return mappedUser;
            }
        } catch (e) {
            console.warn("Backend server connection failed, falling back to local database", e);
        }
        return this.db.users.find(u => (u.phone === id || u.email === id) && u.role === role && u.password === pw) || null;
    }

    public async register(userData: Partial<User>): Promise<User> {
        try {
            const response = await fetch(`${BACKEND_URL}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: userData.name,
                    mobile_number: userData.phone,
                    aadhar_number: userData.aadhaar,
                    password: userData.password,
                    role: userData.role === 'official' ? 'ADMIN' : 'USER',
                    district: userData.location?.district,
                    state: userData.location?.state,
                }),
            });
            if (response.ok) {
                const data = await response.json();
                return mapBackendUser(data.user);
            }
        } catch (e) {
            console.warn("Backend registration connection failed, falling back to local database", e);
        }
        const newUser = { 
            ...userData, role: userData.role || 'citizen', 
            profilePicture: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.name}`,
            email: `${userData.phone}@unified.user` 
        } as User;
        this.db.users.push(newUser);
        this.persist();
        return newUser;
    }

    // ── Voice Authentication ──────────────────────────────────

    public async enrollVoice(audioBlob: Blob): Promise<any> {
        const token = localStorage.getItem('UNIFIED_JWT_TOKEN');
        const formData = new FormData();
        formData.append('audio', audioBlob, 'voice.webm');

        const response = await fetch(`${BACKEND_URL}/users/voice-enroll`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData,
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }
        return response.json();
    }

    public async loginVoice(mobileNumber: string, audioBlob: Blob): Promise<User | null> {
        const formData = new FormData();
        formData.append('audio', audioBlob, 'voice.webm');
        formData.append('mobile_number', mobileNumber);

        const response = await fetch(`${BACKEND_URL}/users/voice-login`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || 'Voice verification failed');
        }

        const data = await response.json();
        localStorage.setItem('UNIFIED_JWT_TOKEN', data.token);
        return mapBackendUser(data.user);
    }

    // ── Reports / Issues ─────────────────────────────────────

    public getReports() { return [...this.db.reports]; }
    public getSOS() { return [...this.db.sos]; }
    public getAnnouncements() { return this.db.announcements; }

    public async createReport(data: any, user: User) {
        try {
            const token = localStorage.getItem('UNIFIED_JWT_TOKEN');
            const response = await fetch(`${BACKEND_URL}/issues`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    description: data.description || data.title,
                    location: data.location || 'Chennai',
                    type: 'OTHER',
                    userId: user.id
                }),
            });
            if (response.ok) {
                const issue = await response.json();
                const mappedReport: DetailedReport = {
                    id: issue.id,
                    title: data.title,
                    category: data.category,
                    description: issue.description,
                    status: ReportStatus.UnderReview,
                    date: issue.createdAt,
                    location: issue.location,
                    coords: data.coords,
                    photo: issue.photo,
                    video: issue.video,
                    priority: data.priority || 'Medium',
                    updates: [{ timestamp: new Date().toISOString(), message: 'Report received by district node.', by: 'District AI' }]
                };
                this.db.reports.unshift(mappedReport);
                this.persist();
                this.broadcastLocal('NEW_ISSUE', mappedReport);
                return mappedReport;
            }
        } catch (e) {
            console.warn("Backend createReport connection failed, falling back to local database", e);
        }

        const newReport: DetailedReport = {
            id: Date.now(), title: data.title, category: data.category, description: data.description,
            status: ReportStatus.UnderReview, date: new Date().toISOString(),
            location: data.location || "Detected Location", coords: data.coords,
            photo: data.photo, video: data.video, priority: data.priority || 'Medium',
            updates: [{ timestamp: new Date().toISOString(), message: 'Report received by district node.', by: 'District AI' }]
        };
        this.db.reports.unshift(newReport);
        this.persist();
        this.broadcastLocal('NEW_ISSUE', newReport);
        return newReport;
    }

    public async updateReport(id: number, updates: Partial<DetailedReport>, actor: string) {
        try {
            const token = localStorage.getItem('UNIFIED_JWT_TOKEN');
            const response = await fetch(`${BACKEND_URL}/issues/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    description: updates.description,
                    location: updates.location,
                }),
            });
            if (response.ok) {
                // Success
            }
        } catch (e) {
            console.warn("Backend updateReport connection failed, falling back to local database", e);
        }

        const idx = this.db.reports.findIndex(r => r.id === id);
        if (idx === -1) return null;
        this.db.reports[idx] = { ...this.db.reports[idx], ...updates };
        this.persist();
        this.broadcastLocal('ISSUE_UPDATED', this.db.reports[idx]);
        return this.db.reports[idx];
    }

    // ── SOS Alerts ──────────────────────────────────────────

    public async createSOS(user: User, video?: string) {
        try {
            const token = localStorage.getItem('UNIFIED_JWT_TOKEN');
            const response = await fetch(`${BACKEND_URL}/sos/start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    latitude: user.location.coords?.lat || 13.0827,
                    longitude: user.location.coords?.lng || 80.2707,
                    deviceInfo: { browser: navigator.userAgent }
                }),
            });
            if (response.ok) {
                const sos = await response.json();
                if (video) {
                    // Upload video in background
                    const uploadData = new FormData();
                    uploadData.append('video', video);
                    uploadData.append('sosAlertId', String(sos.id));
                    fetch(`${BACKEND_URL}/sos/upload-video`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        },
                        body: uploadData
                    }).catch(console.error);
                }
            }
        } catch (e) {
            console.warn("Backend createSOS connection failed, falling back to local database", e);
        }

        const alert: SOSAlert = {
            id: Date.now(), user: { name: user.name, phone: user.phone, profilePicture: user.profilePicture },
            timestamp: new Date().toISOString(), location: { address: 'Live Feed TN', coords: user.location.coords },
            status: 'Active', recordedVideo: video
        };
        this.db.sos.unshift(alert);
        this.persist();
        this.broadcastLocal('SOS_ALERT', alert);
        return alert;
    }

    public async resolveSOS(id: number, actor: string) {
        try {
            const token = localStorage.getItem('UNIFIED_JWT_TOKEN');
            await fetch(`${BACKEND_URL}/sos/complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ sosAlertId: id }),
            });
        } catch (e) {
            console.warn("Backend resolveSOS connection failed, falling back to local database", e);
        }

        const idx = this.db.sos.findIndex(s => s.id === id);
        if (idx !== -1) {
            this.db.sos[idx].status = 'Resolved';
            this.persist();
            this.broadcastLocal('SOS_RESOLVED', id);
        }
    }
}

export const cloudCore = new BackendCore();
