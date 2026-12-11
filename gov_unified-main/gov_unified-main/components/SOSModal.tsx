import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';
import { withPortal } from './withPortal';
import { useNotifications } from '../contexts/NotificationsContext';
import { useTranslation } from '../hooks/useTranslation';
import type { SOSState } from '../types';
import { UserContext } from '../contexts/UserContext';
import { sosService, type SosState } from '../api/sosService';
import { haptic } from '../api/native';

interface SOSModalProps {
    onClose: () => void;
    initialState?: SOSState;
    onActivate?: (videoDataUrl: string) => void;
}

type RecordingState = 'idle' | 'recording' | 'processing' | 'finished';
const RECORDING_DURATION = 60; // 60 seconds

const SOSModal: React.FC<SOSModalProps> = ({ onClose, initialState = 'idle' }) => {
    const { user } = useContext(UserContext);
    const [sos, setSos] = useState<SosState>(sosService.getState());
    useEffect(() => sosService.subscribe(setSos), []);
    const { t } = useTranslation();
    const { showToast } = useNotifications();
    const [sosState, setSosState] = useState<SOSState>(initialState);
    const [countdown, setCountdown] = useState(3);
    const [recordingCountdown, setRecordingCountdown] = useState(RECORDING_DURATION);
    const [recordingState, setRecordingState] = useState<RecordingState>('idle');
    
    const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);

    // The alert goes to the server immediately; the video is uploaded when it is ready.
    const onActivateRef = useRef((video: string) => { if (video) sosService.attachVideo(video); });

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }, []);
    
    const startCamera = useCallback(async (isRecording: boolean) => {
        stopCamera();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user' }, 
                audio: true 
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            if (isRecording) {
                recordedChunksRef.current = [];
                if (typeof MediaRecorder === 'undefined') {
                    showToast("Video recording is not supported.");
                    setRecordingState('finished');
                    onActivateRef.current('');
                    return;
                }
                
                mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });
                mediaRecorderRef.current.ondataavailable = (event) => {
                    if (event.data.size > 0) {
                        recordedChunksRef.current.push(event.data);
                    }
                };
                mediaRecorderRef.current.onstop = () => {
                    setRecordingState('processing');
                    const videoBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        onActivateRef.current(reader.result as string);
                        setRecordingState('finished');
                    };
                    reader.readAsDataURL(videoBlob);
                };
                mediaRecorderRef.current.start();
            }
        } catch (err) {
            console.error("Error accessing camera/mic:", err);
            showToast("Camera access failed. SOS active without video.");
            if(isRecording) {
                setRecordingState('finished');
                onActivateRef.current('');
            }
        }
    }, [showToast, stopCamera]);

    useEffect(() => {
        if (initialState === 'countdown' || sosState === 'countdown') {
            setCountdown(3);
            countdownIntervalRef.current = setInterval(() => {
                setCountdown(prev => {
                    if (prev <= 1) {
                        clearInterval(countdownIntervalRef.current!);
                        setSosState('activated');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => { if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current) };
    }, [initialState, sosState === 'countdown']);


    useEffect(() => {
        if (sosState === 'activated') {
            if (user) sosService.start(user);
            setRecordingState('recording');
            setRecordingCountdown(RECORDING_DURATION);
            startCamera(true);
            
            recordingIntervalRef.current = setInterval(() => {
                setRecordingCountdown(prev => prev - 1);
            }, 1000);

            const recordingTimeout = setTimeout(() => {
                if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                    mediaRecorderRef.current.stop();
                }
                if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
            }, RECORDING_DURATION * 1000);

            return () => {
                clearTimeout(recordingTimeout);
                if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
            }
        }
    }, [sosState, startCamera]);


    useEffect(() => {
        return () => {
            stopCamera();
            if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
        };
    }, [stopCamera]);


    const handleMouseDown = () => {
        if (sosState !== 'idle') return;
        setSosState('holding');
        holdTimeoutRef.current = setTimeout(() => {
            setSosState('countdown');
        }, 1000);
    };

    const handleMouseUp = () => {
        if (sosState === 'holding') {
            setSosState('idle');
            if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
        }
    };

    const handleImSafe = () => {
        stopCamera();
        haptic.success();
        sosService.end();
        showToast("SOS ended. Stay safe.");
        onClose();
    };

    const secondsAgo = sos.lastSyncAt ? Math.max(0, Math.round((Date.now() - sos.lastSyncAt) / 1000)) : null;
    const [, forceTick] = useState(0);
    useEffect(() => { const i = setInterval(() => forceTick(n => n + 1), 1000); return () => clearInterval(i); }, []);
    const familyUrl = sosService.familyMessageUrl();

    const statusBlock = () => {
        const live = sos.phase === 'live';
        const retry = sos.phase === 'retrying';
        return (
            <div className="w-full max-w-sm mx-auto text-center">
                <div className="relative inline-flex mb-5">
                    <span className={`absolute inset-0 rounded-full ${live ? 'bg-brand-400/50' : 'bg-white/30'} animate-ping`} />
                    <span className={`relative w-16 h-16 rounded-full flex items-center justify-center border-4 border-white shadow-2xl ${live ? 'bg-primary-600' : retry ? 'bg-brand-600' : 'bg-white/20'}`}>
                        {live ? <span className="text-3xl">✓</span> : <span className="w-6 h-6 border-4 border-white/40 border-t-white rounded-full animate-spin" />}
                    </span>
                </div>
                <h1 className="text-3xl font-black tracking-tight">
                    {live ? 'ALERT SENT' : retry ? 'NO CONNECTION' : 'SENDING ALERT...'}
                </h1>
                <p className="mt-2 text-sm font-semibold text-white/85">
                    {live && 'Officials can see your live location right now.'}
                    {retry && 'Still trying every few seconds. Call 112 now.'}
                    {!live && !retry && 'Contacting the control room.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className={`px-2.5 py-1 rounded-full border ${sos.hasGps ? 'bg-white/15 border-white/30' : 'bg-brand-500/30 border-brand-300/60'}`}>{sos.hasGps ? 'GPS locked' : 'Using saved area'}</span>
                    {secondsAgo !== null && <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/30">Updated {secondsAgo}s ago</span>}
                    {recordingState === 'recording' && <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/30">Recording {recordingCountdown}s</span>}
                    {sos.videoUploaded && <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/30">Video uploaded</span>}
                </div>
                <div className="mt-6 grid grid-cols-1 gap-3">
                    <a href="tel:112" className="py-3.5 rounded-2xl bg-white text-crimson-800 font-black text-base shadow-xl active:scale-95 transition-transform">Call 112 now</a>
                    {familyUrl && <a href={familyUrl} className="py-3.5 rounded-2xl bg-white/15 border border-white/40 text-white font-black text-base active:scale-95 transition-transform">Message my family</a>}
                </div>
            </div>
        );
    };

    const renderActivatedContent = () => (recordingState === 'processing' && sos.phase !== 'live')
        ? (<div className="z-20 text-center"><div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-6"></div><h1 className="text-3xl font-black">UPLOADING FEED...</h1></div>)
        : statusBlock();


    const renderContent = () => {
        if (sosState === 'activated') {
            return (
                <div className="relative w-full h-full flex flex-col items-center justify-between text-white p-8 bg-red-900">
                    <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover z-0 opacity-50"></video>
                    <div className="absolute inset-0 w-full h-full bg-black/40 z-10"></div>
                    
                    <div className="relative z-20 w-full h-full flex flex-col items-center justify-center">
                        {renderActivatedContent()}
                    </div>
                    
                    <button 
                        onClick={handleImSafe} 
                        className="relative z-20 w-full max-w-sm py-5 px-4 text-black font-black text-xl rounded-2xl bg-white shadow-2xl transform active:scale-95 transition-all"
                    >
                        {t('imSafe')}
                    </button>
                </div>
            );
        }
        
        const isHolding = sosState === 'holding' || sosState === 'countdown';

        return (
            <div 
                className="w-full h-full flex flex-col items-center justify-center text-center p-8 text-white relative overflow-hidden"
                onMouseUp={handleMouseUp}
                onTouchEnd={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                 <div className="kolam-overlay opacity-10 scale-150"></div>
                 <button
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleMouseDown}
                    className="relative w-56 h-56 sm:w-72 sm:h-72 rounded-full border-8 border-white/20 flex flex-col items-center justify-center transition-all duration-300 active:scale-95 focus:outline-none bg-red-600/30 backdrop-blur-md"
                >
                    <div className={`absolute top-0 left-0 w-full h-full rounded-full border-4 border-white transition-transform duration-1000 ease-linear ${isHolding ? 'scale-125 opacity-0' : 'scale-100 opacity-50'}`} style={{animation: isHolding ? 'pulse-sos-button 2s infinite' : 'none'}}></div>
                    {sosState === 'countdown' ? (
                        <span className="text-8xl font-black drop-shadow-xl">{countdown}</span>
                    ) : (
                        <>
                            <span className="text-5xl font-black tracking-tighter drop-shadow-lg">{t('sos')}</span>
                            <span className="text-xs mt-2 font-bold uppercase tracking-widest opacity-80">{t('holdForEmergency')}</span>
                        </>
                    )}
                </button>
                <button onClick={onClose} className="absolute bottom-10 text-white/60 hover:text-white font-bold uppercase tracking-widest text-sm transition-colors z-20">
                    {t('cancel')}
                </button>
            </div>
        );
    };

    return (
        <div 
            className={`fixed inset-0 z-[100] transition-colors duration-500 ${sosState === 'activated' ? 'bg-red-800' : 'bg-slate-900/95 backdrop-blur-xl'}`}
        >
             <style>{`
                @keyframes pulse-sos-button {
                    0% { transform: scale(1); opacity: 0.5; }
                    50% { transform: scale(1.1); opacity: 0.7; }
                    100% { transform: scale(1.2); opacity: 0; }
                }
             `}</style>
            {renderContent()}
        </div>
    );
};

export default withPortal(SOSModal);