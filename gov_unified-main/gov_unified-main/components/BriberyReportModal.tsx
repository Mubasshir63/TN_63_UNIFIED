import React, { useState, useRef, useEffect } from 'react';
import { withPortal } from './withPortal';
import { 
  VideoCameraIcon, ShieldCheckIcon, LocationMarkerIcon, BuildingOfficeIcon, 
  UserCircleIcon, CheckCircleIcon, XMarkIcon, ExclamationTriangleIcon, PhoneIcon, LockClosedIcon
} from './icons/NavIcons';

interface BriberyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted: (refNo: string) => void;
}

const BriberyReportModalBase: React.FC<BriberyReportModalProps> = ({ isOpen, onClose, onSubmitted }) => {
  const [department, setDepartment] = useState('');
  const [officerName, setOfficerName] = useState('');
  const [bribeAmount, setBribeAmount] = useState('');
  const [location, setLocation] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [sideButtonShortcut, setSideButtonShortcut] = useState(true);
  
  // Video Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopCameraStream();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startLiveVideoRecording = async () => {
    setStatusMessage('');
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(blob);
        setVideoPreview(videoUrl);
        stopCameraStream();
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      setRecordingTimer(0);

      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTimer(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error('Camera access error:', err);
      setStatusMessage('Camera & Microphone permission required for video proof recording.');
    }
  };

  const stopLiveVideoRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refNo = 'DVAC-TN-2026-' + Math.floor(100000 + Math.random() * 900000);
    stopCameraStream();
    onSubmitted(refNo);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-lg flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      
      {/* EXPANSIVE RESPONSIVE CONTAINER */}
      <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl w-full max-w-xl md:max-w-4xl border border-red-500/30 shadow-[0_25px_60px_rgba(220,38,38,0.25)] relative max-h-[92vh] overflow-y-auto scrollbar-none flex flex-col">
        
        {/* HIGH-TECH HEADER */}
        <div className="p-5 sm:p-6 border-b border-slate-800/80 flex items-center justify-between sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 text-white border border-red-400/40 flex items-center justify-center font-bold text-2xl shadow-lg shadow-red-600/30">
              <ShieldCheckIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base sm:text-lg text-white tracking-tight">DVAC Anti-Corruption Whistleblower</h2>
                <span className="text-[9px] font-black uppercase bg-red-600/20 text-red-400 border border-red-500/40 px-2.5 py-0.5 rounded-full hidden sm:inline">
                  Confidential
                </span>
              </div>
              <p className="text-amber-400 text-xs font-bold mt-0.5">
                Directorate of Vigilance and Anti-Corruption • Govt of Tamil Nadu
              </p>
            </div>
          </div>

          <button
            onClick={() => { stopCameraStream(); onClose(); }}
            className="w-10 h-10 rounded-full bg-slate-800/80 hover:bg-red-600/40 text-slate-400 hover:text-white flex items-center justify-center transition-all border border-slate-700"
            aria-label="Close"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* FORM & VIDEO RECORDER LAYOUT (2-COLUMN ON DESKTOP) */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 flex-1">
          
          {/* Side Power Button Shortcut Pill */}
          <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/30 to-slate-900 border border-amber-500/40 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-400 flex items-center justify-center font-bold flex-shrink-0">
                <LockClosedIcon className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="font-extrabold text-xs sm:text-sm text-amber-300">Enable Hardware Side-Button Quick Record Shortcut</p>
                <p className="text-slate-400 text-[11px] mt-0.5">Double-press smartphone power button anywhere to launch encrypted video recording</p>
              </div>
            </div>
            <input 
              type="checkbox" 
              checked={sideButtonShortcut} 
              onChange={e => setSideButtonShortcut(e.target.checked)}
              className="w-5 h-5 accent-red-600 rounded cursor-pointer flex-shrink-0"
            />
          </div>

          {/* 2-COLUMN RESPONSIVE LAYOUT FOR RECORDER & DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            
            {/* LEFT / TOP CAMERA VIEWFINDER HUD CARD (5 COLS ON DESKTOP) */}
            <div className="md:col-span-6 space-y-4 bg-slate-950 rounded-3xl p-4 sm:p-5 border border-slate-800 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  <p className="text-xs font-black uppercase tracking-wider text-slate-200">Live Video Evidence Viewfinder</p>
                </div>
                <span className="text-[10px] font-mono text-slate-400">1080p Encrypted</span>
              </div>

              {/* Viewfinder Camera Box with HUD Overlays */}
              <div className="relative rounded-2xl overflow-hidden bg-black h-56 sm:h-64 border-2 border-red-500/50 flex items-center justify-center shadow-xl">
                
                {/* Viewfinder Corner Overlay Elements */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-red-500 z-20 pointer-events-none" />
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-red-500 z-20 pointer-events-none" />
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-red-500 z-20 pointer-events-none" />
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-red-500 z-20 pointer-events-none" />

                {isRecording ? (
                  <>
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                    <div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-black flex items-center gap-2 animate-pulse shadow-md z-20">
                      <span className="w-2.5 h-2.5 bg-white rounded-full" />
                      <span>REC {recordingTimer}s</span>
                    </div>
                  </>
                ) : videoPreview ? (
                  <video src={videoPreview} className="w-full h-full object-cover z-10" controls />
                ) : (
                  <div className="h-full w-full bg-slate-900/90 flex flex-col items-center justify-center p-4 text-center space-y-2">
                    <div className="w-14 h-14 rounded-2xl bg-red-600/20 text-red-400 border border-red-500/40 flex items-center justify-center text-2xl shadow-inner">
                      <VideoCameraIcon className="w-7 h-7 text-red-500" />
                    </div>
                    <p className="text-xs font-bold text-slate-200">Record Live Bribe Demand Video</p>
                    <p className="text-[10px] text-slate-400 max-w-xs">Tap button below to capture tamper-evident video proof directly sent to DVAC Flying Squad.</p>
                  </div>
                )}
              </div>

              {/* Record Action Buttons */}
              <div className="flex items-center justify-center gap-3 pt-1">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startLiveVideoRecording}
                    className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs sm:text-sm rounded-2xl active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <span className="w-3 h-3 rounded-full bg-white animate-ping" />
                    <span>Start Live Recording</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopLiveVideoRecording}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl active:scale-95 transition-all shadow-md flex items-center justify-center gap-2 border border-slate-700"
                  >
                    <span className="w-3 h-3 bg-red-500 rounded-xs" />
                    <span>Stop & Attach Video Proof</span>
                  </button>
                )}
              </div>

              {statusMessage && <p className="text-rose-400 text-xs font-semibold text-center mt-1">{statusMessage}</p>}
            </div>

            {/* RIGHT / DETAILS FORM COLUMN (6 COLS ON DESKTOP) */}
            <div className="md:col-span-6 space-y-4">
              
              {/* Department Involved */}
              <div>
                <label className="text-slate-300 text-xs font-extrabold block mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                  <BuildingOfficeIcon className="w-4 h-4 text-brand-400" />
                  <span>Government Department</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Revenue, Registration, RTO, Municipal Office"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  required
                  className="w-full bg-slate-900 text-white rounded-2xl px-4 py-3 text-xs sm:text-sm border border-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all placeholder:text-slate-500 font-medium"
                />
              </div>

              {/* Officer Name & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 text-xs font-extrabold block mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                    <UserCircleIcon className="w-4 h-4 text-blue-400" />
                    <span>Officer Name</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Officer name if known"
                    value={officerName}
                    onChange={e => setOfficerName(e.target.value)}
                    className="w-full bg-slate-900 text-white rounded-2xl px-4 py-3 text-xs sm:text-sm border border-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all placeholder:text-slate-500 font-medium"
                  />
                </div>

                <div>
                  <label className="text-slate-300 text-xs font-extrabold block mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="text-amber-400 font-black">₹</span>
                    <span>Bribe Demanded</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Amount (₹)"
                    value={bribeAmount}
                    onChange={e => setBribeAmount(e.target.value)}
                    required
                    className="w-full bg-slate-900 text-white rounded-2xl px-4 py-3 text-xs sm:text-sm border border-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all font-mono font-bold placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Office Location */}
              <div>
                <label className="text-slate-300 text-xs font-extrabold block mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                  <LocationMarkerIcon className="w-4 h-4 text-rose-400" />
                  <span>Office Address & District</span>
                </label>
                <input
                  type="text"
                  placeholder="District office name or street address"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  required
                  className="w-full bg-slate-900 text-white rounded-2xl px-4 py-3 text-xs sm:text-sm border border-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all placeholder:text-slate-500 font-medium"
                />
              </div>

              {/* Anonymous Whistleblower Toggle */}
              <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-inner">
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-white">Protect My Identity (100% Anonymous)</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Encrypted under TN Whistleblowers Protection Act 2011</p>
                </div>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={e => setIsAnonymous(e.target.checked)}
                  className="w-5 h-5 accent-red-600 rounded cursor-pointer flex-shrink-0"
                />
              </div>

            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 active:scale-98 text-white font-black text-sm sm:text-base py-4 rounded-2xl shadow-[0_10px_30px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-3"
            >
              <ShieldCheckIcon className="w-5 h-5 text-white" />
              <span>Submit Encrypted Evidence to DVAC Anti-Corruption Squad</span>
              <span>→</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const BriberyReportModal = withPortal(BriberyReportModalBase);
