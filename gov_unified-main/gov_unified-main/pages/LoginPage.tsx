import BrandLogo from '../components/BrandLogo';
import BrandMapLogo from '../components/BrandMapLogo';
import Patrons from '../components/Patrons';
import React, { useState } from 'react';
import type { LocationData, User } from '../types';
import { INDIAN_STATES, LOCATION_COORDS } from '../constants';
import { useTranslation } from '../hooks/useTranslation';
import { ArrowLeftIcon, MicrophoneIcon } from '../components/icons/NavIcons';
import { cloudCore } from '../api/backendCore';
import { TN_MINISTRIES } from '../data/tnMinistriesData';
import { LegalSheet } from '../components/LegalContent';
import type { LegalKind } from '../data/legalText';

interface LoginPageProps {
  onLogin: (identifier: string, password: string) => void;
  onGovLogin: (email: string, password: string, ministryId?: string) => void;
  onRegister: (userData: Omit<User, 'profilePicture' | 'role' | 'email'>) => void;
  onLoginSuccess?: (user: User) => void;
}

const TricolorLogo: React.FC<{ size?: 'sm' | 'lg' }> = ({ size = 'lg' }) => (
    <BrandLogo size={size === 'lg' ? 'lg' : 'sm'} tone="light" withTagline={size === 'lg'} />
);

const LocationSetup: React.FC<{ onLocationSet: (location: LocationData) => void }> = ({ onLocationSet }) => {
    const [district, setDistrict] = useState('');
    const districts = INDIAN_STATES["Tamil Nadu"];

    const handleConfirm = () => {
        if (district) {
            const coords = LOCATION_COORDS[district] || { lat: 13.0827, lng: 80.2707 };
            onLocationSet({ country: 'India', state: 'Tamil Nadu', district, coords });
        }
    };

    return (
        <div className="w-full max-w-md mx-auto p-8 space-y-8 animate-fadeInUp">
            <div className="text-center">
                <TricolorLogo size="sm" />
                <h2 className="text-2xl font-bold text-slate-800 mt-4">Select Your City</h2>
                <p className="text-slate-500 mt-2 text-sm font-medium">Smart City Administration Node</p>
            </div>
            
            <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Location District</label>
                <select 
                    value={district} 
                    onChange={(e) => setDistrict(e.target.value)} 
                    className="w-full px-5 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none transition-all font-semibold text-slate-700 appearance-none shadow-sm"
                >
                    <option value="">Select your city</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
            </div>

            <button
                onClick={handleConfirm}
                disabled={!district}
                className="w-full py-4 px-4 text-white font-black rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 transform hover:scale-[1.02] active:scale-95 transition-all shadow-xl"
            >
                Confirm & Continue
            </button>
        </div>
    );
};

const fmtAadhaar = (v: string) => v.replace(/(\d{4})(?=\d)/g, '$1 ');

const Field: React.FC<{ label: string; hint?: string; error?: string; children: React.ReactNode }> = ({ label, hint, error, children }) => (
    <label className="block">
        <span className="flex justify-between items-baseline mb-1"><span className="text-[11px] font-black text-ink-500 uppercase tracking-wider">{label}</span>{hint && !error && <span className="text-[10px] text-ink-400 font-semibold">{hint}</span>}</span>
        {children}
        {error && <span className="block mt-1 text-[11px] font-bold text-crimson-600 animate-fadeInUp">{error}</span>}
    </label>
);

type View = 'selection' | 'citizen' | 'government';

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onGovLogin, onRegister, onLoginSuccess }) => {
    const { language, setLanguage, t } = useTranslation();
    const [view, setView] = useState<View>('selection');
    const [legal, setLegal] = useState<LegalKind | null>(null);
    const [step, setStep] = useState(1);
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [aadhaar, setAadhaar] = useState('');
    const [password, setPassword] = useState('');
    const [govEmail, setGovEmail] = useState('');
    const [govPassword, setGovPassword] = useState('');
    const [selectedMinistryId, setSelectedMinistryId] = useState<string>('all');
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [showPw, setShowPw] = useState(false);
    const [busy, setBusy] = useState(false);
    const touch = (k: string) => setTouched(p => ({ ...p, [k]: true }));
    const nameOk = name.trim().length >= 3;
    const phoneOk = /^[6-9]\d{9}$/.test(phone);
    const aadhaarOk = aadhaar.length === 12;
    const passwordOk = authMode === 'signup' ? password.length >= 8 : password.length >= 1;
    const strength = Math.min(4, (password.length >= 8 ? 1 : 0) + (/[A-Z]/.test(password) ? 1 : 0) + (/\d/.test(password) ? 1 : 0) + (/[^A-Za-z0-9]/.test(password) ? 1 : 0));

    const [isRecordingVoice, setIsRecordingVoice] = useState(false);
    const [voiceTimer, setVoiceTimer] = useState(4);
    const [voiceError, setVoiceError] = useState('');

    const handleVoiceLogin = async () => {
        if (!phone) {
            setVoiceError('Please enter your mobile number first');
            return;
        }
        setVoiceError('');
        setIsRecordingVoice(true);
        setVoiceTimer(4);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            const chunks: Blob[] = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(chunks, { type: 'audio/webm' });
                try {
                    setVoiceError('Verifying voice pattern...');
                    const user = await cloudCore.loginVoice(phone, audioBlob);
                    if (user && onLoginSuccess) {
                        onLoginSuccess(user);
                    }
                } catch (err: any) {
                    setVoiceError(err.message || 'Voice mismatch. Try again.');
                } finally {
                    setIsRecordingVoice(false);
                    stream.getTracks().forEach(t => t.stop());
                }
            };

            mediaRecorder.start();

            let timeLeft = 4;
            const timerInterval = setInterval(() => {
                timeLeft -= 1;
                setVoiceTimer(timeLeft);
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    mediaRecorder.stop();
                }
            }, 1000);

        } catch (err) {
            console.error('Failed to capture audio', err);
            setVoiceError('Microphone access denied or error occurred.');
            setIsRecordingVoice(false);
        }
    };

    const fieldInput = "w-full px-4 py-3.5 bg-ink-50 border-2 border-ink-100 rounded-2xl focus:border-crimson-500 focus:bg-white outline-none transition-all font-semibold text-ink-900 placeholder:text-ink-300";

    const handleCitizenSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTouched({ name: true, phone: true, aadhaar: true, password: true });
        if (!phoneOk || !passwordOk || (authMode === 'signup' && (!nameOk || !aadhaarOk))) return;
        if (authMode === 'login') {
            setBusy(true);
            try { await Promise.resolve(onLogin(phone, password)); } finally { setBusy(false); }
        } else setStep(2);
    };

    if (step === 2) return (
        <div className="h-full w-full grid place-items-center bg-white p-4">
            <LocationSetup onLocationSet={(l) => onRegister({ name, phone, aadhaar, password, location: l })} />
        </div>
    );

    return (
        <div className="h-full w-full bg-gradient-to-b from-crimson-700 via-crimson-900 to-crimson-950 flex flex-col relative overflow-hidden">
            <LegalSheet kind={legal} onClose={() => setLegal(null)} />
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-brand-400/20 to-transparent pointer-events-none"></div>
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-400 rounded-full blur-3xl opacity-20"></div>
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-brand-400 rounded-full blur-3xl opacity-20"></div>

            <Patrons size={56} delay=".1s" />
            <div className="absolute top-7 left-1/2 -translate-x-1/2 z-20 flex rounded-full bg-black/25 backdrop-blur border border-white/20 p-0.5 text-xs font-bold">
                {(['en', 'ta'] as const).map(l => (
                    <button key={l} onClick={() => setLanguage(l)} className={`px-3 py-1.5 rounded-full transition-colors ${language === l ? 'bg-brand-400 text-ink-950' : 'text-white/80'}`}>{l === 'en' ? 'EN' : 'தமிழ்'}</button>
                ))}
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-6 z-10">
                {view === 'selection' ? (
                    <div className="w-full max-sm text-center space-y-12 animate-scaleIn">
                        <div className="flex flex-col items-center">
                            <BrandMapLogo size={210} className="mb-3" />
                            <h1 className="fx-rise text-4xl font-black tracking-tight text-brand-300">Unified</h1>
                            <p className="fx-rise text-white/70 font-bold uppercase tracking-[0.2em] text-[10px] mt-1" style={{ animationDelay: '.15s' }}>{t('loginTagline')}</p>
                        </div>

                        <div className="space-y-4">
                            <button 
                                onClick={() => setView('citizen')} 
                                className="fx-rise fx-tilt fx-shine w-full py-5 bg-white border-2 border-slate-100 rounded-3xl shadow-xl shadow-slate-200/50 flex flex-col items-center group hover:border-teal-500 transition-all active:scale-95"
                            >
                                <span className="text-lg font-black text-slate-800">{t('citizenHub')}</span>
                                <span className="text-xs font-bold text-teal-600 mt-1 uppercase tracking-widest">{t('accessServices')}</span>
                            </button>

                            <button 
                                onClick={() => setView('government')} 
                                className="fx-rise fx-tilt w-full py-5 bg-ink-900 border border-brand-400/40 rounded-3xl shadow-2xl shadow-slate-900/30 flex flex-col items-center transform hover:bg-slate-800 transition-all active:scale-95"
                            >
                                <span className="text-lg font-black text-white tracking-wide">{t('officialPortal')}</span>
                                <span className="text-xs font-bold text-teal-400 mt-1 uppercase tracking-widest">{t('governmentLogin')}</span>
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2 px-1">
                            {[[t('chipReport'), t('chipReportSub')], [t('chipTrack'), t('chipTrackSub')], [t('chipSos'), t('chipSosSub')]].map(([a, b], i) => (
                                <div key={a} className="fx-rise rounded-2xl bg-white/10 backdrop-blur border border-white/15 py-2.5" style={{ animationDelay: `${0.35 + i * 0.12}s` }}>
                                    <div className="text-brand-300 font-black text-sm">{a}</div>
                                    <div className="text-white/60 text-[10px] font-semibold">{b}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : view === 'citizen' ? (
                    <div className="bg-white p-6 pt-5 rounded-[2rem] shadow-2xl w-full max-w-sm relative animate-fadeInUp border border-brand-200/60">
                        <button onClick={() => setView('selection')} aria-label="Back" className="absolute top-4 left-4 p-2 text-ink-400 hover:text-ink-700 hover:bg-ink-50 rounded-full transition-all"><ArrowLeftIcon className="w-5 h-5" /></button>

                        <div className="flex flex-col items-center pt-2 mb-4">
                            <BrandMapLogo size={84} className="mb-1" />
                            <h2 className="text-2xl font-black text-ink-900 tracking-tight mt-1">{authMode === 'login' ? t('welcomeBackTitle') : t('joinUnified')}</h2>
                            <p className="text-ink-500 text-sm font-semibold mt-0.5 text-center">{authMode === 'login' ? t('signInSubtitle') : t('joinSub')}</p>
                        </div>

                        <div className="grid grid-cols-2 p-1 bg-ink-100 rounded-2xl mb-4 text-sm font-black">
                            {(['login', 'signup'] as const).map(m => (
                                <button key={m} type="button" onClick={() => { setAuthMode(m); setTouched({}); }} className={`py-2.5 rounded-xl transition-all ${authMode === m ? 'bg-white text-crimson-800 shadow' : 'text-ink-500'}`}>
                                    {m === 'login' ? t('signIn') : t('signUp')}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleCitizenSubmit} className="space-y-3" noValidate>
                            {authMode === 'signup' && (
                                <Field label={t('fullName')} error={touched.name && !nameOk ? t('errName') : ''}>
                                    <input autoComplete="name" type="text" placeholder="e.g. Karthik Raja" value={name} onChange={e => setName(e.target.value)} onBlur={() => touch('name')} className={fieldInput} />
                                </Field>
                            )}
                            <Field label={t('mobileNumber')} error={touched.phone && !phoneOk ? t('errPhone') : ''}>
                                <div className="flex items-stretch">
                                    <span className="px-3 grid place-items-center bg-brand-100 text-crimson-800 font-black text-sm rounded-l-2xl border-2 border-r-0 border-ink-100">+91</span>
                                    <input autoComplete="tel" inputMode="numeric" maxLength={10} type="tel" placeholder="98765 43210" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} onBlur={() => touch('phone')} className={fieldInput + ' rounded-l-none'} />
                                </div>
                            </Field>
                            {authMode === 'signup' && (
                                <Field label={t('aadhaarNumber')} hint={t('aadhaarHint')} error={touched.aadhaar && !aadhaarOk ? t('errAadhaar') : ''}>
                                    <input inputMode="numeric" maxLength={14} type="text" placeholder="1234 5678 9012" value={fmtAadhaar(aadhaar)} onChange={e => setAadhaar(e.target.value.replace(/\D/g, '').slice(0, 12))} onBlur={() => touch('aadhaar')} className={fieldInput} />
                                </Field>
                            )}
                            <Field label={t('password')} hint={authMode === 'signup' ? t('errPassword8') : ''} error={touched.password && !passwordOk ? (authMode === 'signup' ? t('errPassword8') : t('errPassword')) : ''}>
                                <div className="relative">
                                    <input autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onBlur={() => touch('password')} className={fieldInput + ' pr-16'} />
                                    <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-crimson-700">{showPw ? t('hide') : t('show')}</button>
                                </div>
                                {authMode === 'signup' && password && (
                                    <div className="flex gap-1 mt-2">{[0, 1, 2, 3].map(i => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < strength ? (strength < 3 ? 'bg-brand-500' : 'bg-emerald-500') : 'bg-ink-100'}`} />)}</div>
                                )}
                            </Field>

                            <button type="submit" disabled={busy} className="fx-shine w-full py-4 bg-gradient-to-r from-crimson-700 to-crimson-600 text-white font-black rounded-2xl shadow-lg shadow-crimson-900/25 active:scale-[.98] transition-all mt-2 disabled:opacity-70">
                                {busy ? t('pleaseWait') : authMode === 'login' ? t('signIn') : t('continueBtn')}
                            </button>
                            <p className="text-center text-[11px] text-ink-500 font-semibold leading-relaxed">
                                {t('agreeTo')}{' '}
                                <button type="button" onClick={() => setLegal('terms')} className="underline font-black text-crimson-700">{t('termsOfUse')}</button>{' '}{t('andWord')}{' '}
                                <button type="button" onClick={() => setLegal('privacy')} className="underline font-black text-crimson-700">{t('privacyPolicy')}</button>
                            </p>
                        </form>

                        {authMode === 'login' && (
                            <div className="mt-3">
                                <div className="flex items-center my-3">
                                    <div className="flex-1 border-t border-ink-100"></div>
                                    <span className="px-3 text-[10px] text-ink-400 font-black uppercase tracking-[0.15em] whitespace-nowrap">{t('orLabel')}</span>
                                    <div className="flex-1 border-t border-ink-100"></div>
                                </div>
                                {isRecordingVoice ? (
                                    <div className="w-full py-3 bg-brand-50 border-2 border-brand-300 rounded-2xl flex flex-col items-center space-y-1 animate-pulse">
                                        <span className="text-xs font-black text-crimson-800 uppercase tracking-wider">Listening… say: "My voice is my password"</span>
                                        <div className="text-xl font-black text-crimson-700">{voiceTimer}s</div>
                                    </div>
                                ) : (
                                    <button type="button" onClick={handleVoiceLogin} className="w-full py-3 border-2 border-ink-100 hover:border-crimson-500 text-ink-700 font-black rounded-2xl flex items-center justify-center gap-2 bg-white transition-all active:scale-[.98]">
                                        <MicrophoneIcon className="w-5 h-5" />
                                        <span className="text-xs uppercase tracking-wider">{t('voiceSignIn')}</span>
                                    </button>
                                )}
                                {voiceError && <p className="text-center text-[11px] font-bold text-crimson-600 mt-2 animate-fadeInUp">{voiceError}</p>}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl shadow-slate-900/40 w-full max-w-md text-white relative animate-fadeInUp border border-slate-800">
                        <button onClick={() => setView('selection')} className="absolute top-6 left-6 p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-all"><ArrowLeftIcon/></button>
                        
                        <div className="text-center mb-6 pt-8">
                            <BrandMapLogo size={110} className="mx-auto mb-2" />
                            <h2 className="text-2xl font-black text-white tracking-wide uppercase">Command Center</h2>
                            <p className="text-teal-400 text-xs font-bold mt-1 tracking-widest">Minister · MLA · Officer login</p>
                        </div>

                        <form onSubmit={(e) => { e.preventDefault(); onGovLogin(govEmail.trim(), govPassword, selectedMinistryId); }} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Target State Ministry (34 Available)</label>
                                <select
                                    value={selectedMinistryId}
                                    onChange={(e) => {
                                        setSelectedMinistryId(e.target.value);
                                    }}
                                    className="w-full px-4 py-3.5 bg-slate-800 border-2 border-teal-500/40 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500 transition-all font-bold text-white text-xs appearance-none"
                                >
                                    <option value="all" className="bg-slate-900 text-amber-300 font-bold">🏛️ Master Executive Command Center (All 34 Ministries)</option>
                                    {TN_MINISTRIES.map(m => (
                                        <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                                            {m.icon} {m.name} ({m.nameTA})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Official Govt Email</label>
                                <input type="email" placeholder="official.id@tn.gov.in" value={govEmail} onChange={e => setGovEmail(e.target.value)} required className="w-full px-5 py-3.5 bg-slate-800 border border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500 transition-all font-medium text-white text-xs" />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Access Passcode</label>
                                <input type="password" placeholder="Access Passcode" value={govPassword} onChange={e => setGovPassword(e.target.value)} required className="w-full px-5 py-3.5 bg-slate-800 border border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500 transition-all font-medium text-white text-xs" />
                            </div>

                            <button type="submit" className="w-full py-4 bg-teal-600 hover:bg-teal-500 text-white font-black rounded-2xl shadow-xl shadow-teal-900/50 transform hover:scale-[1.02] active:scale-95 transition-all text-xs uppercase tracking-wider mt-2">
                                Launch Ministry Portal ➔
                            </button>
                        </form>

                    </div>
                )}
            </div>

            <div className="z-10 pb-5 pt-2 flex flex-col items-center gap-2">
                <p className="text-center text-white/60 text-[10px] font-black uppercase tracking-widest">
                    {t('tagline')}
                </p>
            </div>
        </div>
    );
};

export default LoginPage;