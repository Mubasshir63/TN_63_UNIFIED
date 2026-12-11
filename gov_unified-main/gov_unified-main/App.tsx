import React, { useState, useEffect, useMemo, useRef } from 'react';
import { App as CapApp } from '@capacitor/app';
import { drafts } from './api/drafts';
import SplashScreen from './components/SplashScreen';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import MapPage from './pages/MapPage';
import ReportPage from './pages/CommunityPage';
import ProfilePage from './pages/ProfilePage';
import BottomNav from './components/BottomNav';
import { UserContext } from './contexts/UserContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { NotificationsProvider, useNotifications } from './contexts/NotificationsContext';
import type { User, DetailedReport, SOSAlert, SOSState } from './types';
import { Page, ReportStatus } from './types';
import Header from './components/Header';
import NotificationsPanel from './components/NotificationsPanel';
import { useTranslation } from './hooks/useTranslation';
import * as mockApi from './api/mockApi';
import { cloudCore } from './api/backendCore';

// === TN GOVERNMENT SERVICES IMPORTS ===
import TNDashboardPage from './pages/tn/TNDashboardPage';
import TNMinistriesPage from './pages/tn/TNMinistriesPage';
import TNMinistryDetailPage from './pages/tn/TNMinistryDetailPage';
import TNAIAssistantPage from './pages/tn/TNAIAssistantPage';
import { TN_MINISTRIES } from './data/tnMinistriesData';
// Agriculture Ecosystem
import AgricultureDashboard from './pages/tn/agriculture/AgricultureDashboard';
import CropAdvisoryPage from './pages/tn/agriculture/CropAdvisoryPage';
import CropDiseasePage from './pages/tn/agriculture/CropDiseasePage';
import SoilHealthPage from './pages/tn/agriculture/SoilHealthPage';
import WeatherIntelligencePage from './pages/tn/agriculture/WeatherIntelligencePage';
import IrrigationPage from './pages/tn/agriculture/IrrigationPage';
import SubsidiesPage from './pages/tn/agriculture/SubsidiesPage';
import FertilizerPage from './pages/tn/agriculture/FertilizerPage';
import SeedInfoPage from './pages/tn/agriculture/SeedInfoPage';
import MarketPricePage from './pages/tn/agriculture/MarketPricePage';
import FarmerRegistrationPage from './pages/tn/agriculture/FarmerRegistrationPage';
import CropInsurancePage from './pages/tn/agriculture/CropInsurancePage';
import LoanAssistancePage from './pages/tn/agriculture/LoanAssistancePage';
import FarmerForumPage from './pages/tn/agriculture/FarmerForumPage';
import YieldPredictionPage from './pages/tn/agriculture/YieldPredictionPage';
import AgriAIAssistantPage from './pages/tn/agriculture/AgriAIAssistantPage';

// Service Pages
import GovtPortalsPage from './pages/services/GovtPortalsPage';
import ComplaintRegistrationPage from './pages/services/ComplaintRegistrationPage';
import WaterPowerPage from './pages/services/WaterPowerPage';
import TransportInfoPage from './pages/services/TransportInfoPage';
import WasteTrackerPage from './pages/services/WasteTrackerPage';
import MedicalHelpPage from './pages/services/MedicalHelpPage';
import LocalEventsPage from './pages/services/LocalEventsPage';
import VolunteerPage from './pages/services/VolunteerPage';
import NeighbourhoodPage from './pages/services/NeighbourhoodPage';
import RemindersPage from './pages/services/RemindersPage';
import { dueSoon } from './api/reminders';
import DownloadCenterPage from './pages/services/DownloadCenterPage';
import GovtSchemesPage from './pages/services/GovtSchemesPage';
import LegalHelpPage from './pages/services/LegalHelpPage';
import AadhaarServicesPage from './pages/services/AadhaarServicesPage';
import PassportSevaPage from './pages/services/PassportSevaPage';
import FindBloodBanksPage from './pages/services/FindBloodBanksPage';
import BookVaccinationPage from './pages/services/BookVaccinationPage';
import EmergencyAmbulancePage from './pages/services/EmergencyAmbulancePage';
import MetroCardRechargePage from './pages/services/MetroCardRechargePage';
import ParkingFinderPage from './pages/services/ParkingFinderPage';
import NewConnectionPage from './pages/services/NewConnectionPage';
import CommunityCentersPage from './pages/services/CommunityCentersPage';
import PropertyTaxPage from './pages/services/PropertyTaxPage';
import LandRecordsPage from './pages/services/LandRecordsPage';
import SchoolAdmissionsPage from './pages/services/SchoolAdmissionsPage';
import PublicLibrariesPage from './pages/services/PublicLibrariesPage';
import DigitalLockerPage from './pages/services/DigitalLockerPage';
import CyberSafetyPage from './pages/services/CyberSafetyPage';
import MomsCarePage from './pages/services/MomsCarePage';

// Common Components
import ServiceTransition from './components/ServiceTransition';
import VoiceAssistantModal from './components/VoiceAssistantModal';
import AiAssistantModal from './components/AiAssistantModal';
import SOSModal from './components/SOSModal';
import { haptic, isNative, onNetworkChange } from './api/native';
import EditProfileModal from './components/EditProfileModal';
import ReportDetailModal from './components/ReportDetailModal';
import SOSDetailModal from './components/SOSDetailModal';

// Views
import AllAnnouncementsPage from './pages/home/AllAnnouncementsPage';
import AllReportsPage from './pages/profile/AllReportsPage';
import SOSHistoryPage from './pages/profile/SOSHistoryPage';
import GovtDashboardPage from './pages/gov/GovtDashboardPage';
import AboutUsPage from './pages/profile/AboutUsPage';
import LegalPage from './pages/profile/LegalPage';
import AccountSettingsPage from './pages/profile/AccountSettingsPage';
import HelpAndSupportPage from './pages/profile/HelpAndSupportPage';
import EmergencyContactsPage from './pages/profile/EmergencyContactsPage';
import TrackApplicationsPage from './pages/profile/TrackApplicationsPage';
import RequestMedicalHelpPage from './pages/profile/RequestMedicalHelpPage';

/** Short two-tone alarm so officers notice a new SOS even if they are not looking. */
function sirenBeep() {
  try {
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    [880, 660, 880, 660].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = f; o.type = 'square'; g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.25); o.stop(ctx.currentTime + i * 0.25 + 0.22);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch { /* audio not available */ }
}

const AppContent: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, _setCurrentPage] = useState<Page>(Page.Home);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [transitioningService, setTransitioningService] = useState<string | null>(null);
  const [activeHomePageView, setActiveHomePageView] = useState<string>('dashboard');
  const [activeProfilePageView, setActiveProfilePageView] = useState<string>('dashboard');
  const [modalReport, setModalReport] = useState<DetailedReport | null>(null);
  const [modalSosAlert, setModalSosAlert] = useState<SOSAlert | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const [isAiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [isVoiceAssistantOpen, setVoiceAssistantOpen] = useState(false);
  const [isEditProfileOpen, setEditProfileOpen] = useState(false);
  const [mapFilter, setMapFilter] = useState<string | null>(null);
  const [sosModalState, setSosModalState] = useState<{open: boolean, initialState: SOSState}>({open: false, initialState: 'idle'});
  
  const [reports, setReports] = useState<DetailedReport[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>([]);

  // === TN GOV STATE ===
  const [tnView, setTnView] = useState<string>('dashboard'); // dashboard | ministries | ministry | agriculture | agri-sub | tn-ai
  const [tnMinistryId, setTnMinistryId] = useState<string>('');
  const [tnAgriSection, setTnAgriSection] = useState<string>('dashboard');
  const [isTNAIOpen, setTNAIOpen] = useState(false);

  const notifications = useNotifications();
  const { t } = useTranslation();

  // Restore the previous session (token in storage) when the app opens.
  useEffect(() => {
    cloudCore.restoreSession().then(u => { if (u) setUser(u); });
    const onUnauthorized = () => setUser(null);
    window.addEventListener('unified:unauthorized', onUnauthorized);
    return () => window.removeEventListener('unified:unauthorized', onUnauthorized);
  }, []);

  // Remind about bills and renewals that are due soon.
  useEffect(() => {
    if (!user) return;
    const due = dueSoon();
    if (due.length) notifications.addNotification('Due soon', due.length === 1 ? `${due[0].title} is due soon` : `${due[0].title} and ${due.length - 1} more are due soon`, Page.Services);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Live sync with the server while someone is signed in.
  useEffect(() => {
    if (!user) { setReports([]); setSosAlerts([]); return; }

    setReports(cloudCore.getReports());
    setSosAlerts(cloudCore.getSOS());

    const unsubscribe = cloudCore.subscribe((event, data) => {
        const latest = cloudCore.getReports();
        if (user.role !== 'official') {
          // Tell the citizen when the department moves their complaint forward.
          latest.forEach(r => {
            const raw = (r as any).rawStatus as string;
            const prev = lastStatus.current.get(r.id);
            if (prev && prev !== raw) {
              const label = (r as any).statusLabel || raw;
              notifications.showToast(`Update on "${r.title}": ${label}`);
              notifications.addNotification('Complaint update', `${r.title} is now ${label}`, Page.Profile);
              haptic.success();
            }
            lastStatus.current.set(r.id, raw);
          });
        }
        setReports(latest);
        setSosAlerts(cloudCore.getSOS());

        if (user.role === 'official') {
            if (event === 'SOS_ALERT') { notifications.showToast(`🚨 SOS ALERT: ${String(data.user.name).toUpperCase()}`); sirenBeep(); haptic.sos(); }
            if (event === 'NEW_ISSUE') notifications.addNotification('New complaint', `${data.category}: ${data.title}`, Page.Home);
        }
    });
    cloudCore.startSync(user);

    return () => { unsubscribe(); cloudCore.stopSync(); };
  }, [user?.id, user?.role]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5600);
    return () => clearTimeout(timer);
  }, []);

  const lastStatus = useRef<Map<any, string>>(new Map());
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => { mainRef.current?.scrollTo({ top: 0 }); }, [currentPage, activeService, activeHomePageView, activeProfilePageView, tnView]);

  const backState = useRef<{ closeTop: () => boolean; canGoBack: boolean; goBack: () => void }>({ closeTop: () => false, canGoBack: false, goBack: () => {} });
  backState.current = {
    closeTop: () => {
      if (sosModalState.open) return false; // never swallow back during an SOS; the user ends it with "I'm safe"
      if (isNotificationsOpen) { setNotificationsOpen(false); return true; }
      if (isAiAssistantOpen) { setAiAssistantOpen(false); return true; }
      if (isVoiceAssistantOpen) { setVoiceAssistantOpen(false); return true; }
      return false;
    },
    canGoBack: !!user && user.role !== 'official' && (currentPage !== Page.Home || !!activeService || activeHomePageView !== 'dashboard' || activeProfilePageView !== 'dashboard'),
    goBack: () => { if (activeService) setActiveService(null); else if (activeHomePageView !== 'dashboard') setActiveHomePageView('dashboard'); else if (activeProfilePageView !== 'dashboard') setActiveProfilePageView('dashboard'); else setCurrentPage(Page.Home); },
  };

  const handleCreateNewIssue = async (newIssueData: any): Promise<number | false> => {
      if (!user) return false;
      try {
        const created = await cloudCore.createReport(newIssueData, user);
        notifications.showToast('Complaint submitted. The department has been notified.');
        return created.id;
      } catch (e: any) {
        if (e?.status === 0) {
          drafts.add(newIssueData);
          haptic.warning();
          notifications.showToast('No internet. Complaint saved on your phone and will be sent automatically.');
          return 0;
        }
        notifications.showToast(`Could not submit complaint: ${e.message}`);
        return false;
      }
  };

  // Send saved offline complaints when the connection returns (and once on login).
  useEffect(() => {
    if (!user || user.role === 'official') return;
    const flush = async () => {
      const n = await drafts.flush(d => cloudCore.createReport(d, user));
      if (n > 0) notifications.showToast(`${n} saved complaint${n > 1 ? 's' : ''} sent.`);
    };
    flush();
    return onNetworkChange(online => { if (online) flush(); });
  }, [user?.id]);

  // Android back button: close things first, then go home, then exit.
  useEffect(() => {
    if (!isNative) return;
    let h: { remove: () => void } | undefined;
    CapApp.addListener('backButton', () => {
      const st = backState.current;
      if (st.closeTop()) return;
      if (st.canGoBack) st.goBack(); else CapApp.exitApp();
    }).then(x => { h = x; });
    return () => { h?.remove(); };
  }, []);

  const setCurrentPage = (page: Page) => {
    if (page !== currentPage) {
      setActiveService(null);
      setActiveHomePageView('dashboard');
      setActiveProfilePageView('dashboard');
      // Reset TN Gov state on page change
      if (page !== Page.TNGov) {
        setTnView('dashboard');
        setTnMinistryId('');
        setTnAgriSection('dashboard');
      }
    }
    _setCurrentPage(page);
  };

  // TN Gov navigation handlers
  const navigateToTNSection = (section: string, id?: string) => {
    if (section === 'ministry' && id) { setTnMinistryId(id); setTnView('ministry'); }
    else if (section === 'ministries') setTnView('ministries');
    else if (section === 'agriculture') setTnView('agriculture');
    else if (section === 'ai') setTNAIOpen(true);
    else if (section === 'track') setTnView('track');
    else if (section === 'schemes') setTnView('schemes');
    else if (section === 'announcements') setTnView('announcements');
    else if (section === 'apply') setTnView('dashboard');
    else setTnView('dashboard');
  };

  const navigateToAgriSection = (agriSection: string) => {
    setTnAgriSection(agriSection);
    setTnView('agri-sub');
  };

  const renderTNAgriSection = () => {
    const backToAgri = () => setTnView('agriculture');
    switch (tnAgriSection) {
      case 'advisory': return <CropAdvisoryPage onBack={backToAgri} />;
      case 'disease': return <CropDiseasePage onBack={backToAgri} />;
      case 'soil': return <SoilHealthPage onBack={backToAgri} />;
      case 'weather': return <WeatherIntelligencePage onBack={backToAgri} />;
      case 'irrigation': return <IrrigationPage onBack={backToAgri} />;
      case 'subsidies': return <SubsidiesPage onBack={backToAgri} />;
      case 'fertilizer': return <FertilizerPage onBack={backToAgri} />;
      case 'seeds': return <SeedInfoPage onBack={backToAgri} />;
      case 'market': return <MarketPricePage onBack={backToAgri} />;
      case 'farmer-reg': return <FarmerRegistrationPage onBack={backToAgri} />;
      case 'insurance': return <CropInsurancePage onBack={backToAgri} />;
      case 'loan': return <LoanAssistancePage onBack={backToAgri} />;
      case 'forum': return <FarmerForumPage onBack={backToAgri} />;
      case 'yield': return <YieldPredictionPage onBack={backToAgri} />;
      case 'ai-assistant': return <AgriAIAssistantPage onBack={backToAgri} />;
      default: return <AgricultureDashboard onBack={() => setTnView('dashboard')} onNavigate={navigateToAgriSection} />;
    }
  };

  const renderTNGovContent = () => {
    switch (tnView) {
      case 'ministries':
        return <TNMinistriesPage onBack={() => setTnView('dashboard')} onSelectMinistry={(id) => { setTnMinistryId(id); setTnView('ministry'); }} />;
      case 'ministry':
        return <TNMinistryDetailPage ministryId={tnMinistryId} onBack={() => setTnView('ministries')} onApplyScheme={() => setTnView('dashboard')} />;
      case 'agriculture':
        return <AgricultureDashboard onBack={() => setTnView('dashboard')} onNavigate={navigateToAgriSection} />;
      case 'agri-sub':
        return renderTNAgriSection();
      case 'tn-ai':
        return <TNAIAssistantPage onBack={() => setTnView('dashboard')} onNavigateToMinistry={(id) => { setTnMinistryId(id); setTnView('ministry'); }} />;
      default:
        return <TNDashboardPage setCurrentPage={setCurrentPage} navigateToTNSection={navigateToTNSection} onOpenAIAssistant={() => setTnView('tn-ai')} />;
    }
  };

  const navigateToService = (serviceId: string) => {
    if (serviceId === 'fileNewReport') { setCurrentPage(Page.Report); return; }
    setTransitioningService(serviceId);
  };
  
  const handleTransitionEnd = (serviceId: string) => {
      _setCurrentPage(Page.Services);
      setActiveService(serviceId);
      setTransitioningService(null);
  };

  const handleLogin = async (id: string, pw: string) => {
    try {
      const loggedInUser = await mockApi.login(id, pw, 'citizen');
      if(loggedInUser) { setUser(loggedInUser); setCurrentPage(Page.Home); }
      else notifications.showToast('Invalid mobile number or password.');
    } catch (e: any) { notifications.showToast(e.message); }
  };
  
  const handleGovLogin = async (email: string, pw: string, ministryId?: string) => {
    let loggedInUser: User | null = null;
    try { loggedInUser = await mockApi.login(email, pw, 'official'); }
    catch (e: any) { notifications.showToast(e.message); return; }
    if (loggedInUser) {
      const minId = ministryId || 'all';
      const minObj = minId !== 'all' ? TN_MINISTRIES.find(m => m.id === minId) : undefined;
      const userWithMin: User = {
        ...loggedInUser,
        ministryId: minId,
        ministryName: loggedInUser.designation || (minObj ? minObj.name : 'State Control Center')
      };
      setUser(userWithMin);
    } else {
      notifications.showToast('Invalid official ID or passcode.');
    }
  };

  const userContextValue = useMemo(() => ({ user, setUser, logout: () => { cloudCore.logout(); setUser(null); } }), [user]);

  // Inside a sub-screen (service page, profile sub-page, AI chat, TN Gov section) show only that screen: it has its own back arrow.
  const inSubScreen = !!user && user.role !== 'official' && (!!activeService || activeHomePageView !== 'dashboard' || activeProfilePageView !== 'dashboard' || currentPage === Page.TNAIAssistant || (currentPage === Page.TNGov && tnView !== 'dashboard'));
  if (showSplash) return <SplashScreen />;
  if (transitioningService) return <ServiceTransition serviceKey={transitioningService} onTransitionEnd={() => handleTransitionEnd(transitioningService)} />;

  return (
    <UserContext.Provider value={userContextValue}>
      <div className="h-full bg-gray-50 text-gray-800 antialiased overflow-hidden">
        {!user ? (
          <LoginPage onLogin={handleLogin} onGovLogin={handleGovLogin} onRegister={(u) => cloudCore.register(u).then(setUser).catch((e: any) => notifications.showToast(e.message))} onLoginSuccess={setUser} />
        ) : user.role === 'official' ? (
          <GovtDashboardPage
            reports={reports}
            alerts={sosAlerts}
            onUpdateReportStatus={(id, status) => { cloudCore.updateReport(id, { status }, `${user.name} (${user.ministryName || 'Control Room'})`).catch((e: any) => notifications.showToast(`Update failed: ${e.message}`)); }}
            onAssignReport={(id, assigneeName) => { cloudCore.updateReport(id, { assigned_to: { id: assigneeName, name: assigneeName, role: 'Officer' }, rawStatus: 'IN_PROGRESS' } as any, `${user.name} (${user.ministryName || 'Control Room'})`).catch((e: any) => notifications.showToast(`Assign failed: ${e.message}`)); }}
            onRemarkReport={async (id, message) => { await cloudCore.addRemark(id, message); }}
            onEscalateReport={(id) => { cloudCore.updateReport(id, { priority: 'Critical', note: 'Escalated to critical priority' } as any, `${user.name} (${user.ministryName || 'Control Room'})`).catch((e: any) => notifications.showToast(`Escalate failed: ${e.message}`)); }}
            onSOSAction={(id: number, action: 'Acknowledge' | 'Resolve') => { if (action === 'Resolve') cloudCore.resolveSOS(id, user.name).catch((e: any) => notifications.showToast(`SOS update failed: ${e.message}`)); else cloudCore.acknowledgeSOS(id, user.name).then(() => notifications.showToast('SOS acknowledged. Dispatch help, then mark it resolved.')).catch((e: any) => notifications.showToast(`SOS update failed: ${e.message}`)); }}
          />
        ) : (
          <div className={`relative ${inSubScreen ? '' : 'pb-16'} h-dvh w-full flex flex-col`}>
            {!inSubScreen && <Header user={user} unreadCount={notifications.unreadCount} searchQuery={searchQuery} onSearchChange={(e) => setSearchQuery(e.target.value)} onNotificationsClick={() => setNotificationsOpen(true)} onProfileClick={() => setCurrentPage(Page.Profile)} onAiAssistantClick={() => setAiAssistantOpen(true)} onVoiceAssistantClick={() => setVoiceAssistantOpen(true)} searchPlaceholder={t('searchPlaceholder')} />}
            <NotificationsPanel isOpen={isNotificationsOpen} onClose={() => setNotificationsOpen(false)} onNavigate={setCurrentPage} />
            <main ref={mainRef} className="flex-1 overflow-y-auto">
              <div key={currentPage + activeProfilePageView + activeHomePageView + (activeService || '') + tnView} className="animate-page-enter h-full">
                {currentPage === Page.Home && (activeHomePageView === 'dashboard' ? <HomePage setCurrentPage={setCurrentPage} navigateToService={navigateToService} setView={setActiveHomePageView} searchQuery={searchQuery} triggerSosFlow={() => setSosModalState({open: true, initialState: 'countdown'})} /> : <AllAnnouncementsPage onBack={() => setActiveHomePageView('dashboard')} />)}
                {currentPage === Page.Services && (
                    !activeService ? <ServicesPage onSelectService={navigateToService} setCurrentPage={setCurrentPage} searchQuery={searchQuery} /> :
                    activeService === 'govtPortals' ? <GovtPortalsPage onBack={() => setActiveService(null)} /> :
                    activeService === 'complaintRegistration' ? <ComplaintRegistrationPage onBack={() => setActiveService(null)} onCreateIssue={handleCreateNewIssue} /> :
                    activeService === 'waterPower' ? <WaterPowerPage onBack={() => setActiveService(null)} onCreateIssue={handleCreateNewIssue} /> :
                    activeService === 'transportInfo' ? <TransportInfoPage onBack={() => setActiveService(null)} /> :
                    activeService === 'wasteTracker' ? <WasteTrackerPage onBack={() => setActiveService(null)} onCreateIssue={handleCreateNewIssue} /> :
                    activeService === 'medicalHelp' ? <MedicalHelpPage onBack={() => setActiveService(null)} /> :
                    activeService === 'localEvents' ? <LocalEventsPage onBack={() => setActiveService(null)} /> :
                    activeService === 'reminders' ? <RemindersPage onBack={() => setActiveService(null)} /> :
                    activeService === 'neighbourhood' ? <NeighbourhoodPage onBack={() => setActiveService(null)} /> :
                    activeService === 'volunteer' ? <VolunteerPage onBack={() => setActiveService(null)} /> :
                    activeService === 'downloadCenter' ? <DownloadCenterPage onBack={() => setActiveService(null)} /> :
                    activeService === 'govtSchemes' ? <GovtSchemesPage onBack={() => setActiveService(null)} /> :
                    activeService === 'legalHelp' ? <LegalHelpPage onBack={() => setActiveService(null)} onLaunchAiAssistant={() => setAiAssistantOpen(true)} /> :
                    activeService === 'aadhaarServices' ? <AadhaarServicesPage onBack={() => setActiveService(null)} /> :
                    activeService === 'passportSeva' ? <PassportSevaPage onBack={() => setActiveService(null)} /> :
                    activeService === 'findBloodBanks' ? <FindBloodBanksPage onBack={() => setActiveService(null)} /> :
                    activeService === 'bookVaccination' ? <BookVaccinationPage onBack={() => setActiveService(null)} /> :
                    activeService === 'emergencyAmbulance' ? <EmergencyAmbulancePage onBack={() => setActiveService(null)} /> :
                    activeService === 'metroCardRecharge' ? <MetroCardRechargePage onBack={() => setActiveService(null)} /> :
                    activeService === 'parkingFinder' ? <ParkingFinderPage onBack={() => setActiveService(null)} /> :
                    activeService === 'newConnection' ? <NewConnectionPage onBack={() => setActiveService(null)} /> :
                    activeService === 'communityCenters' ? <CommunityCentersPage onBack={() => setActiveService(null)} /> :
                    activeService === 'propertyTax' ? <PropertyTaxPage onBack={() => setActiveService(null)} /> :
                    activeService === 'landRecords' ? <LandRecordsPage onBack={() => setActiveService(null)} /> :
                    activeService === 'schoolAdmissions' ? <SchoolAdmissionsPage onBack={() => setActiveService(null)} /> :
                    activeService === 'publicLibraries' ? <PublicLibrariesPage onBack={() => setActiveService(null)} /> :
                    activeService === 'digitalLocker' ? <DigitalLockerPage onBack={() => setActiveService(null)} /> :
                    activeService === 'cyberSafety' ? <CyberSafetyPage onBack={() => setActiveService(null)} /> :
                    activeService === 'momsCare' ? <MomsCarePage onBack={() => setActiveService(null)} navigateToMapWithFilter={(f) => { setMapFilter(f); setCurrentPage(Page.Map); }} /> :
                    <ServicesPage onSelectService={navigateToService} setCurrentPage={setCurrentPage} searchQuery={searchQuery} />
                )}
                {currentPage === Page.Map && <MapPage userLocation={user.location} reports={reports} setCurrentPage={setCurrentPage} filter={mapFilter} onClearFilter={() => setMapFilter(null)} />}
                {currentPage === Page.Report && <ReportPage onAddNewReport={handleCreateNewIssue} />}
                {currentPage === Page.TNGov && renderTNGovContent()}
                {currentPage === Page.TNAIAssistant && <TNAIAssistantPage onBack={() => setCurrentPage(Page.Home)} onNavigateToMinistry={(id) => { setTnMinistryId(id); setTnView('ministry'); setCurrentPage(Page.TNGov); }} />}
                {currentPage === Page.Profile && (
                    activeProfilePageView === 'dashboard' ? <ProfilePage setView={setActiveProfilePageView} onEditProfileClick={() => setEditProfileOpen(true)} navigateToMapWithFilter={(f) => { setMapFilter(f); setCurrentPage(Page.Map); }} /> : 
                    activeProfilePageView === 'allReports' ? <AllReportsPage reports={reports} onBack={() => setActiveProfilePageView('dashboard')} onSelectReport={setModalReport} /> : 
                    activeProfilePageView === 'sosHistory' ? <SOSHistoryPage alerts={sosAlerts} onBack={() => setActiveProfilePageView('dashboard')} onSelectAlert={setModalSosAlert} /> : 
                    activeProfilePageView === 'accountSettings' ? <AccountSettingsPage onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'privacy' ? <LegalPage kind="privacy" onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'terms' ? <LegalPage kind="terms" onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'aboutUs' ? <AboutUsPage onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'helpSupport' ? <HelpAndSupportPage onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'emergencyContacts' ? <EmergencyContactsPage onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'trackApplications' ? <TrackApplicationsPage onBack={() => setActiveProfilePageView('dashboard')} /> : 
                    activeProfilePageView === 'requestMedicalHelp' ? <RequestMedicalHelpPage onBack={() => setActiveProfilePageView('dashboard')} onSubmit={(_d) => { notifications.showToast('Medical request submitted.'); setActiveProfilePageView('dashboard'); }} /> : 
                    <ProfilePage setView={setActiveProfilePageView} onEditProfileClick={() => setEditProfileOpen(true)} navigateToMapWithFilter={(f) => { setMapFilter(f); setCurrentPage(Page.Map); }} />
                )}
              </div>

            </main>
            {!inSubScreen && <BottomNav currentPage={currentPage} setCurrentPage={setCurrentPage} />}
            {modalReport && <ReportDetailModal report={modalReport} onClose={() => setModalReport(null)} />}
            {modalSosAlert && <SOSDetailModal alert={modalSosAlert} onClose={() => setModalSosAlert(null)} />}
            {isAiAssistantOpen && <AiAssistantModal onClose={() => setAiAssistantOpen(false)} />}
            {isVoiceAssistantOpen && <VoiceAssistantModal onClose={() => setVoiceAssistantOpen(false)} onCommand={(cmd) => { 
                if (cmd.action === 'navigateToPage') setCurrentPage(cmd.payload.page);
                if (cmd.action === 'navigateToService') navigateToService(cmd.payload.serviceId);
                setVoiceAssistantOpen(false);
            }} />}
            {isEditProfileOpen && <EditProfileModal user={user} onClose={() => setEditProfileOpen(false)} onSave={(u) => { cloudCore.register(u).then(setUser); setEditProfileOpen(false); }} />}
            {sosModalState.open && <SOSModal onClose={() => setSosModalState({open: false, initialState: 'idle'})} initialState={sosModalState.initialState} />}
          </div>
        )}
      </div>
    </UserContext.Provider>
  );
};

const App: React.FC = () => (
  <LanguageProvider>
    <NotificationsProvider>
      <AppContent />
    </NotificationsProvider>
  </LanguageProvider>
);

export default App;