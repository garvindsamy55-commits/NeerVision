import { useState } from 'react';
import {
  Activity,
  Bell,
  Camera,
  Droplets,
  HelpCircle,
  Home,
  MapPin,
  Menu,
  Navigation,
  ShieldAlert,
  User,
  Users,
  X,
} from 'lucide-react';
import { INITIAL_FLOOD_GRIDS, INITIAL_FLOOD_REPORTS } from './data/chennaiDemoData';
import type { FloodGrid, FloodReport, VerificationStatus } from './types/neervision';
import { translations } from './i18n/translations';
import type { Language } from './i18n/translations';
import { LandingPage } from './components/LandingPage';
import { LiveFloodMap } from './components/LiveFloodMap';
import { AIFloodAnalyzer } from './components/AIFloodAnalyzer';
import { SafeRoutePlanner } from './components/SafeRoutePlanner';
import { CommunityReporting } from './components/CommunityReporting';
import { AuthorityCommandCentre } from './components/AuthorityCommandCentre';
import { HowItWorks } from './components/HowItWorks';

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reports, setReports] = useState<FloodReport[]>(INITIAL_FLOOD_REPORTS);
  const [grids, setGrids] = useState<FloodGrid[]>(INITIAL_FLOOD_GRIDS);

  const t = translations[lang];

  const handleToggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));

  const handlePublishReport = (newReport: FloodReport) => {
    setReports((prev) => [newReport, ...prev]);
    // Also update or add a grid cell around the new report
    setGrids((prev) => [
      {
        gridId: `GRID-${newReport.id}`,
        areaName: newReport.locationName,
        center: [newReport.latitude, newReport.longitude],
        bounds: [
          [newReport.latitude - 0.007, newReport.longitude - 0.008],
          [newReport.latitude + 0.007, newReport.longitude + 0.008],
        ],
        estimatedDepthBand: newReport.depthBand,
        severity: newReport.severity,
        confidence: newReport.confidence,
        supportingReportCount: 1,
        latestReportTime: 'Just now',
        freshnessStatus: 'Fresh',
        coverageStatus: newReport.severity === 'unknown' ? 'unknown' : 'adequate',
      },
      ...prev,
    ]);
  };

  const handleUpdateStatus = (id: string, status: VerificationStatus) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, verificationStatus: status } : r))
    );
  };

  const verifiedCount = reports.filter((r) => r.verificationStatus === 'verified').length;

  if (activeTab === 'overview') {
    return (
      <LandingPage
        lang={lang}
        onToggleLang={handleToggleLang}
        onNavigate={(tab) => setActiveTab(tab)}
        reportCount={reports.length}
        verifiedCount={verifiedCount}
      />
    );
  }

  const navItems = [
    { id: 'overview', label: t.nav.overview, icon: <Home className="w-4 h-4" /> },
    { id: 'map', label: t.nav.liveMap, icon: <MapPin className="w-4 h-4" /> },
    { id: 'analyzer', label: t.nav.aiAnalyzer, icon: <Camera className="w-4 h-4" /> },
    { id: 'routing', label: t.nav.routePlanner, icon: <Navigation className="w-4 h-4" /> },
    { id: 'community', label: t.nav.community, icon: <Users className="w-4 h-4" /> },
    { id: 'authority', label: t.nav.authority, icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'how', label: t.nav.howItWorks, icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F0F6FC] flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 h-14 border-b border-cyan-500/15 bg-[#07111F]/95 backdrop-blur-md px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 rounded-lg bg-[#101D2D] text-slate-300"
            aria-label="Toggle Menu"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#20D9F2] to-[#0E7490] flex items-center justify-center">
              <Droplets className="w-4 h-4 text-[#07111F]" />
            </div>
            <span className="font-display font-bold tracking-wider text-base text-white">
              {t.brand.name}
            </span>
          </div>
          <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-[#FF9F43] border border-amber-500/25">
            <Activity className="w-3 h-3" /> {t.brand.demoBadge}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-block text-xs text-slate-400 bg-[#101D2D] px-2.5 py-1 rounded-lg border border-slate-800">
            Chennai, TN
          </span>
          <button
            onClick={handleToggleLang}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#101D2D] hover:bg-[#16273C] border border-cyan-500/25 text-[#20D9F2] transition cursor-pointer"
          >
            {lang === 'en' ? 'தமிழ் / EN' : 'EN / தமிழ்'}
          </button>
          <button
            className="p-1.5 rounded-lg bg-[#101D2D] text-slate-300 hover:text-[#20D9F2] border border-slate-800"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <div className="w-7 h-7 rounded-full bg-[#101D2D] border border-cyan-500/30 flex items-center justify-center text-[#20D9F2]">
            <User className="w-4 h-4" />
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Left Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static inset-y-14 left-0 z-40 w-60 bg-[#0A1525] border-r border-slate-800/80 p-3 flex flex-col justify-between transition-transform duration-200`}
        >
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#20D9F2]/15 text-[#20D9F2] border border-[#20D9F2]/30 font-semibold'
                    : 'text-slate-300 hover:bg-[#101D2D] hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-3 rounded-xl bg-[#101D2D]/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-white">NEERVISION v1.0</div>
            <div>Demo Timestamp: Live Sim</div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-[1400px] mx-auto w-full">
          {activeTab === 'map' && <LiveFloodMap lang={lang} reports={reports} grids={grids} />}
          {activeTab === 'analyzer' && (
            <AIFloodAnalyzer lang={lang} onPublishReport={handlePublishReport} />
          )}
          {activeTab === 'routing' && <SafeRoutePlanner lang={lang} />}
          {activeTab === 'community' && (
            <CommunityReporting lang={lang} reports={reports} onAddReport={handlePublishReport} />
          )}
          {activeTab === 'authority' && (
            <AuthorityCommandCentre
              lang={lang}
              reports={reports}
              grids={grids}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
          {activeTab === 'how' && <HowItWorks />}
        </main>
      </div>
    </div>
  );
}

export default App;
