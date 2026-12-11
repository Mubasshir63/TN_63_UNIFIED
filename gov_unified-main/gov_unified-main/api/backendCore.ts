/**
 * backendCore.ts
 * The single data layer of the app. Everything is stored on the server:
 * a citizen files a complaint -> it is saved in the database -> officials
 * see it on their dashboard within a few seconds (polling), and citizens
 * see status updates from officials the same way.
 *
 * There is no offline/local fallback for accounts or complaints on purpose:
 * a real app must never pretend a complaint was filed when it was not.
 */
import {
    DetailedReport, SOSAlert, User, ReportStatus, Announcement,
} from '../types';
import {
    ApiError, apiGet, apiPatch, apiPost, apiPostForm, setToken, BACKEND_URL, getToken,
} from './apiClient';

const POLL_MS = 8000;
const ASSIGN_KEY = 'UNIFIED_ASSIGNMENTS_V1';

type Listener = (event: string, data: any) => void;

/** Map backend DB user fields to frontend User type */
function mapBackendUser(b: any): User {
    return {
        ...b,
        id: b.id,
        name: b.full_name || b.name || 'Citizen',
        phone: b.mobile_number || b.phone || '',
        aadhaar: b.aadhar_number || b.aadhaar || '',
        email: b.email || `${b.mobile_number}@unified.user`,
        profilePicture: b.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(b.full_name || b.name || 'user')}`,
        location: b.location || {
            country: 'India',
            state: b.state || 'Tamil Nadu',
            district: b.district || 'Chennai',
            coords: { lat: 13.0827, lng: 80.2707 },
        },
        role: ['official', 'ADMIN', 'OWNER', 'MINISTER', 'MLA', 'OFFICER'].includes(b.role) ? 'official' : 'citizen',
        govRole: b.govRole || (['ADMIN', 'OWNER', 'MINISTER', 'MLA', 'OFFICER'].includes(b.role) ? b.role : null),
    };
}

const STATUS_LABEL: Record<string, string> = {
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under review',
    IN_PROGRESS: 'In progress',
    RESOLVED: 'Resolved',
    REJECTED: 'Rejected',
};

const PRIORITY_LABEL: Record<string, DetailedReport['priority']> = {
    LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical',
};

function toReportStatus(raw: string): ReportStatus {
    if (raw === 'RESOLVED' || raw === 'REJECTED') return ReportStatus.Resolved;
    return ReportStatus.UnderReview;
}

function readAssignments(): Record<string, any> {
    try { return JSON.parse(localStorage.getItem(ASSIGN_KEY) || '{}'); } catch { return {}; }
}

function mapIssue(i: any): DetailedReport {
    const assignments = readAssignments();
    const report: DetailedReport = {
        id: i.id,
        title: i.title || i.category || 'Complaint',
        category: i.category || 'Other',
        description: i.description,
        status: toReportStatus(i.status),
        date: i.createdAt,
        location: i.location,
        coords: {
            lat: typeof i.latitude === 'number' ? i.latitude : 13.0827,
            lng: typeof i.longitude === 'number' ? i.longitude : 80.2707,
        },
        photo: i.photo || undefined,
        video: i.video || undefined,
        priority: PRIORITY_LABEL[i.priority] || 'Medium',
        updates: (i.updates || []).map((u: any) => ({
            timestamp: u.createdAt,
            message: u.message,
            by: u.by,
        })),
        assigned_to: assignments[i.id],
    };
    (report as any).rawStatus = i.status;
    (report as any).statusLabel = STATUS_LABEL[i.status] || i.status;
    (report as any).reporter = i.user ? { name: i.user.full_name, phone: i.user.mobile_number } : undefined;
    return report;
}

function dataUrlToBlob(dataUrl: string): Blob | null {
    try {
        const [meta, b64] = dataUrl.split(',');
        const mime = /data:(.*?);base64/.exec(meta)?.[1] || 'application/octet-stream';
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let n = 0; n < bin.length; n++) bytes[n] = bin.charCodeAt(n);
        return new Blob([bytes], { type: mime });
    } catch {
        return null;
    }
}

class BackendCore {
    private reports: DetailedReport[] = [];
    private sos: SOSAlert[] = [];
    private announcements: Announcement[] = [
        { id: 1, title: 'Welcome to Unified', content: 'One app for every Tamil Nadu government service.', source: 'Government of Tamil Nadu', timestamp: new Date().toISOString(), status: ReportStatus.Resolved },
    ];
    private listeners: Listener[] = [];
    private timer: ReturnType<typeof setInterval> | null = null;
    private currentUser: User | null = null;
    private knownIssueIds = new Set<number>();
    private knownSosIds = new Set<number>();
    private firstLoad = true;
    private sosFirstLoad = true;
    private sosTimer: ReturnType<typeof setInterval> | null = null;
    private visibilityHandler = () => { if (document.visibilityState === 'visible') this.refresh(); };

    // ── Subscriptions ────────────────────────────────────────
    public subscribe(cb: Listener) {
        this.listeners.push(cb);
        return () => { this.listeners = this.listeners.filter(l => l !== cb); };
    }
    private emit(event: string, data?: any) { this.listeners.forEach(l => l(event, data)); }

    // ── Live sync (polling) ──────────────────────────────────
    public startSync(user: User) {
        this.stopSync();
        this.currentUser = user;
        this.firstLoad = true;
        this.sosFirstLoad = true;
        this.refresh();
        this.timer = setInterval(() => this.refresh(), POLL_MS);
        if (user.role === 'official') {
            this.refreshSos();
            this.sosTimer = setInterval(() => this.refreshSos(), 3000);
        }
        document.addEventListener('visibilitychange', this.visibilityHandler);
    }

    public stopSync() {
        if (this.timer) clearInterval(this.timer);
        if (this.sosTimer) clearInterval(this.sosTimer);
        this.timer = null;
        this.sosTimer = null;
        document.removeEventListener('visibilitychange', this.visibilityHandler);
        this.currentUser = null;
        this.reports = [];
        this.sos = [];
        this.knownIssueIds.clear();
        this.knownSosIds.clear();
    }

    public async refresh() {
        const user = this.currentUser;
        if (!user || !getToken()) return;
        try {
            const isOfficial = user.role === 'official';
            const res: any = await apiGet(isOfficial ? '/issues?page_size=100' : '/issues/mine?page_size=100');
            const list: any[] = Array.isArray(res) ? res : res.data || [];
            const mapped = list.map(mapIssue);

            const fresh = mapped.filter(r => !this.knownIssueIds.has(r.id));
            mapped.forEach(r => this.knownIssueIds.add(r.id));
            this.reports = mapped;
            if (isOfficial && !this.firstLoad) fresh.forEach(r => this.emit('NEW_ISSUE', r));

            this.firstLoad = false;
            this.emit('SYNC', null);
        } catch (e) {
            console.warn('Sync failed', e);
        }
    }

    /** SOS is polled faster (every 3s) than complaints because every second counts. */
    public async refreshSos() {
        const user = this.currentUser;
        if (!user || user.role !== 'official' || !getToken()) return;
        try {
            const sosList: any[] = await apiGet('/sos/active');
            const mappedSos = sosList.map(s => this.mapSos(s));
            const freshSos = mappedSos.filter(s => s.status === 'Active' && !this.knownSosIds.has(s.id));
            mappedSos.forEach(s => this.knownSosIds.add(s.id));
            const changed = JSON.stringify(mappedSos) !== JSON.stringify(this.sos);
            this.sos = mappedSos;
            if (!this.sosFirstLoad) freshSos.forEach(s => this.emit('SOS_ALERT', s));
            this.sosFirstLoad = false;
            if (changed) this.emit('SYNC', null);
        } catch (e) {
            if (!(e instanceof ApiError) || e.status !== 403) console.warn('SOS sync failed', e);
        }
    }

    private mapSos(s: any): SOSAlert {
        const loc = s.locations?.[0];
        return {
            id: s.id,
            user: {
                name: s.user?.full_name || 'Citizen',
                phone: s.user?.mobile_number || '',
                profilePicture: s.user?.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(s.user?.full_name || 'user')}`,
            },
            timestamp: s.createdAt,
            location: {
                address: loc ? `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}` : 'Location pending',
                coords: loc ? { lat: loc.latitude, lng: loc.longitude } : { lat: 13.0827, lng: 80.2707 },
            },
            status: s.status === 'ACTIVE' ? 'Active' : s.status === 'ACKNOWLEDGED' ? 'Acknowledged' : 'Resolved',
            recordedVideo: s.videoUrl || undefined,
        };
    }

    // ── Authentication ───────────────────────────────────────
    /** Returns the user, or null for wrong ID/password. Throws if the server is unreachable. */
    public async login(id: string, pw: string, role: 'citizen' | 'official'): Promise<User | null> {
        try {
            const data: any = await apiPost('/users/login', { identifier: id.trim(), password: pw });
            const user = mapBackendUser(data.user);
            if (role === 'official' && user.role !== 'official') return null;
            if (role === 'citizen' && user.role === 'official') return null;
            setToken(data.token);
            return user;
        } catch (e) {
            if (e instanceof ApiError && e.status > 0 && e.status < 500) return null;
            throw e;
        }
    }

    public async register(userData: Partial<User>): Promise<User> {
        await apiPost('/users', {
            full_name: userData.name,
            mobile_number: userData.phone,
            aadhar_number: userData.aadhaar,
            password: userData.password,
            district: userData.location?.district,
            state: userData.location?.state,
        });
        const user = await this.login(String(userData.phone), String(userData.password), 'citizen');
        if (!user) throw new Error('Account created, but automatic sign-in failed. Please log in.');
        return user;
    }

    public logout() {
        this.stopSync();
        setToken(null);
    }

    /** Re-load the signed-in user from the token (used when the app is reopened). */
    public async restoreSession(): Promise<User | null> {
        if (!getToken()) return null;
        try {
            const data: any = await apiGet('/users/me');
            return mapBackendUser(data.user || data);
        } catch {
            return null;
        }
    }

    // ── Voice Authentication ──────────────────────────────────
    public async enrollVoice(audioBlob: Blob): Promise<any> {
        const form = new FormData();
        form.append('audio', audioBlob, 'voice.webm');
        return apiPostForm('/users/voice-enroll', form);
    }

    public async loginVoice(mobileNumber: string, audioBlob: Blob): Promise<User | null> {
        const form = new FormData();
        form.append('audio', audioBlob, 'voice.webm');
        form.append('mobile_number', mobileNumber);
        const data: any = await apiPostForm('/users/voice-login', form);
        setToken(data.token);
        return mapBackendUser(data.user);
    }

    // ── Reports / Complaints ─────────────────────────────────
    public getReports() { return [...this.reports]; }
    public getSOS() { return [...this.sos]; }
    public getAnnouncements() { return this.announcements; }

    public async createReport(data: any, user: User): Promise<DetailedReport> {
        const place = data.location || (data.coords
            ? `${user.location?.district || 'Tamil Nadu'} (${Number(data.coords.lat).toFixed(5)}, ${Number(data.coords.lng).toFixed(5)})`
            : 'Not specified');
        const buildForm = (withMedia: boolean) => {
            const form = new FormData();
            form.append('title', data.title || data.category || 'Complaint');
            form.append('category', data.category || 'Other');
            form.append('description', data.description || data.title || '');
            form.append('location', place);
            form.append('priority', String(data.priority || 'Medium').toUpperCase());
            if (data.village) form.append('village', data.village);
            if (data.constituency) form.append('constituency', data.constituency);
            if (data.coords) {
                form.append('latitude', String(data.coords.lat));
                form.append('longitude', String(data.coords.lng));
            }
            if (withMedia) {
                if (typeof data.photo === 'string' && data.photo.startsWith('data:')) {
                    const b = dataUrlToBlob(data.photo);
                    if (b) form.append('photo', b, 'photo.jpg');
                }
                if (typeof data.video === 'string' && data.video.startsWith('data:')) {
                    const b = dataUrlToBlob(data.video);
                    if (b) form.append('video', b, 'video.webm');
                }
            }
            return form;
        };

        let issue: any;
        try {
            issue = await apiPostForm('/issues', buildForm(true));
        } catch (e) {
            // If only the photo/video upload failed on the server, still file the complaint.
            if (e instanceof ApiError && e.status >= 500 && (data.photo || data.video)) {
                issue = await apiPostForm('/issues', buildForm(false));
            } else {
                throw e;
            }
        }
        const report = mapIssue(issue);
        this.knownIssueIds.add(report.id);
        this.reports = [report, ...this.reports];
        this.emit('SYNC', null);
        return report;
    }

    /** Officials: change status/priority, add a note, or record an assignment. */
    public async updateReport(id: number, updates: Partial<DetailedReport> & { rawStatus?: string; note?: string }, actor: string): Promise<DetailedReport | null> {
        const body: any = { by: actor };
        if (updates.rawStatus) body.status = updates.rawStatus;
        else if (updates.status === ReportStatus.Resolved) body.status = 'RESOLVED';
        else if (updates.status === ReportStatus.UnderReview) body.status = 'UNDER_REVIEW';
        if (updates.priority) body.priority = String(updates.priority).toUpperCase();

        if (updates.assigned_to) {
            const all = readAssignments();
            all[id] = updates.assigned_to;
            try { localStorage.setItem(ASSIGN_KEY, JSON.stringify(all)); } catch { /* ignore */ }
            body.message = `Assigned to ${updates.assigned_to.name} (${updates.assigned_to.role})`;
        } else if (updates.note) {
            body.message = updates.note;
        }

        const issue = await apiPatch(`/issues/${id}/status`, body);
        const report = mapIssue(issue);
        this.reports = this.reports.map(r => (r.id === id ? report : r));
        this.emit('SYNC', null);
        return report;
    }

    /** State admin: government logins. */
    public async listOfficials(): Promise<any[]> {
        const res: any = await apiGet('/users/officials');
        return res.data || [];
    }
    public async createOfficial(body: any): Promise<any> {
        return apiPost('/users/officials', body);
    }

    /** Any official (a minister too) adds a remark to the shared timeline without changing the status. */
    public async addRemark(id: number, message: string): Promise<DetailedReport | null> {
        const issue = await apiPost(`/issues/${id}/remark`, { message });
        const report = mapIssue(issue);
        this.reports = this.reports.map(r => (r.id === id ? report : r));
        this.emit('SYNC', null);
        return report;
    }

    // ── SOS Alerts ──────────────────────────────────────────
    public async createSOS(user: User, video?: string): Promise<SOSAlert> {
        const sos: any = await apiPost('/sos/start', {
            latitude: user.location.coords?.lat || 13.0827,
            longitude: user.location.coords?.lng || 80.2707,
            deviceInfo: { browser: navigator.userAgent },
        });
        if (video && video.startsWith('data:')) {
            const blob = dataUrlToBlob(video);
            if (blob) {
                const form = new FormData();
                form.append('video', blob, 'sos.webm');
                form.append('sosAlertId', String(sos.id));
                apiPostForm('/sos/upload-video', form).catch(console.error);
            }
        }
        return {
            id: sos.id,
            user: { name: user.name, phone: user.phone, profilePicture: user.profilePicture },
            timestamp: sos.createdAt || new Date().toISOString(),
            location: { address: 'Live location shared', coords: user.location.coords },
            status: 'Active',
            recordedVideo: video,
        };
    }

    public async acknowledgeSOS(id: number, actor: string) {
        await apiPatch(`/sos/${id}/acknowledge`, { by: actor });
        this.sos = this.sos.map(s => (s.id === id ? { ...s, status: 'Acknowledged' as const } : s));
        this.emit('SYNC', null);
    }

    public async resolveSOS(id: number, _actor: string) {
        await apiPost('/sos/complete', { sosAlertId: id });
        this.sos = this.sos.map(s => (s.id === id ? { ...s, status: 'Resolved' as const } : s));
        this.emit('SOS_RESOLVED', id);
        this.emit('SYNC', null);
    }
}

export { BACKEND_URL };
export const cloudCore = new BackendCore();
