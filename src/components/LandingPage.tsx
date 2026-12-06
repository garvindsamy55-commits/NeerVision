import React from 'react';
import {
  Activity,
  ArrowRight,
  Camera,
  Droplets,
  MapPin,
  Navigation,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface LandingPageProps {
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (tab: string) => void;
  reportCount: number;
  verifiedCount: number;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  onToggleLang,
  onNavigate,
  reportCount,
  verifiedCount,
}) => {
  const t = translations[lang];

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F0F6FC] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-cyan-500/15 bg-[#07111F]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#20D9F2] to-[#0E7490] flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Droplets className="w-5 h-5 text-[#07111F]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold tracking-wider text-lg text-white">
                  {t.brand.name}
                </span>
                <span className="hidden sm:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/15 text-[#20D9F2] border border-cyan-500/30">
                  {t.brand.tamilMeaning}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">{t.brand.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-[#FF9F43] border border-amber-500/25">
              <Activity className="w-3.5 h-3.5" />
              {t.brand.demoBadge}
            </span>
            <button
              onClick={onToggleLang}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#101D2D] hover:bg-[#16273C] border border-cyan-500/25 text-[#20D9F2] transition cursor-pointer"
            >
              {lang === 'en' ? 'தமிழ் / EN' : 'EN / தமிழ்'}
            </button>
            <button
              onClick={() => onNavigate('map')}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#20D9F2] hover:bg-[#38E1F8] text-[#07111F] transition cursor-pointer"
            >
              {t.landing.ctaPrimary}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 border-b border-slate-800/80">
        {/* Animated Geospatial Grid Background */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(32,217,242,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(32,217,242,0.15) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#20D9F2]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#FF9F43]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[#20D9F2] text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              {t.landing.badge}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
              {t.landing.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              {t.landing.heroSub}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => onNavigate('map')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#20D9F2] hover:bg-[#38E1F8] text-[#07111F] font-semibold text-sm shadow-lg shadow-cyan-500/25 transition cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                {t.landing.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('analyzer')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#101D2D] hover:bg-[#16273C] text-white border border-cyan-500/30 font-semibold text-sm transition cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#20D9F2]" />
                {t.landing.ctaSecondary}
              </button>
            </div>

            <div className="pt-2 flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-[#FF9F43] animate-pulse" />
              {t.landing.demoNotice}
            </div>
          </div>

          {/* Geospatial Flood Overlay Visual Card */}
          <div className="lg:col-span-5">
            <div className="nv-panel rounded-2xl p-4 relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-[#20D9F2]">SECTOR: CHENNAI // DEMO_FEED</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-[#FF9F43] border border-amber-500/30">
                  SIMULATED OVERLAY
                </span>
              </div>
              <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-[#07111F]">
                <img
                  src="https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=900&q=80"
                  alt="Flooded urban street with NEERVISION AI overlay"
                  className="w-full h-full object-cover opacity-80"
                />
                {/* Simulated AI Bounding Box */}
                <div className="absolute left-[18%] top-[42%] w-[38%] h-[35%] border-2 border-[#20D9F2] rounded bg-[#20D9F2]/10">
                  <span className="absolute -top-5 left-0 bg-[#20D9F2] text-[#07111F] text-[10px] font-bold px-1.5 py-0.5 rounded">
                    car 92% • ~58% submerged
                  </span>
                </div>
                <div className="absolute left-[64%] top-[35%] w-[14%] h-[44%] border-2 border-[#FF9F43] rounded bg-[#FF9F43]/10">
                  <span className="absolute -top-5 left-0 bg-[#FF9F43] text-[#07111F] text-[10px] font-bold px-1.5 py-0.5 rounded">
                    person 87%
                  </span>
                </div>
                {/* Waterline */}
                <div className="absolute inset-x-0 top-[66%] border-t-2 border-dashed border-[#FF4D5A] flex justify-end pr-2">
                  <span className="bg-[#FF4D5A] text-white text-[10px] font-bold px-1.5 py-0.5 rounded -mt-3">
                    EST: WAIST LEVEL
                  </span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#07111F]/80 rounded-lg p-2 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Depth Band</div>
                  <div className="text-xs font-bold text-[#FF9F43]">Waist Level</div>
                </div>
                <div className="bg-[#07111F]/80 rounded-lg p-2 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Confidence</div>
                  <div className="text-xs font-bold text-[#20D9F2]">86% (Demo)</div>
                </div>
                <div className="bg-[#07111F]/80 rounded-lg p-2 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Two-Wheeler</div>
                  <div className="text-xs font-bold text-[#FF4D5A]">AVOID</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Configurable Demo Stats */}
      <section className="py-10 border-b border-slate-800/80 bg-[#0A1626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
            {t.landing.statsTitle}
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="nv-panel-subtle rounded-xl p-4">
              <div className="text-2xl font-display font-bold text-white">{reportCount}</div>
              <div className="text-xs text-slate-400 mt-1">{t.landing.stats.reports}</div>
            </div>
            <div className="nv-panel-subtle rounded-xl p-4">
              <div className="text-2xl font-display font-bold text-[#27D7A0]">{verifiedCount}</div>
              <div className="text-xs text-slate-400 mt-1">{t.landing.stats.verified}</div>
            </div>
            <div className="nv-panel-subtle rounded-xl p-4">
              <div className="text-2xl font-display font-bold text-[#20D9F2]">5 Vehicles</div>
              <div className="text-xs text-slate-400 mt-1">{t.landing.stats.routes}</div>
            </div>
            <div className="nv-panel-subtle rounded-xl p-4">
              <div className="text-2xl font-display font-bold text-slate-300">2 Zones</div>
              <div className="text-xs text-slate-400 mt-1">{t.landing.stats.unknown}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Capabilities */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-8">
          {t.landing.capabilitiesTitle}
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div
            onClick={() => onNavigate('analyzer')}
            className="nv-panel rounded-2xl p-6 hover:border-[#20D9F2]/50 transition cursor-pointer"
          >
            <Camera className="w-8 h-8 text-[#20D9F2] mb-4" />
            <h3 className="font-display text-lg font-bold text-white mb-2">
              AI Flood Photo Analyzer
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Detects cars &amp; pedestrians, estimates submerged fraction, and classifies depth bands without claiming false centimetre precision.
            </p>
          </div>
          <div
            onClick={() => onNavigate('routing')}
            className="nv-panel rounded-2xl p-6 hover:border-[#20D9F2]/50 transition cursor-pointer"
          >
            <Navigation className="w-8 h-8 text-[#27D7A0] mb-4" />
            <h3 className="font-display text-lg font-bold text-white mb-2">
              Vehicle-Aware Safe Routing
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Compares shortest vs. flood-aware routes for two-wheelers, cars, ambulances, and buses using configurable water-depth thresholds.
            </p>
          </div>
          <div
            onClick={() => onNavigate('authority')}
            className="nv-panel rounded-2xl p-6 hover:border-[#20D9F2]/50 transition cursor-pointer"
          >
            <ShieldAlert className="w-8 h-8 text-[#FF9F43] mb-4" />
            <h3 className="font-display text-lg font-bold text-white mb-2">
              Authority Command Centre
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Real-time municipal control room for triaging critical zones, reviewing low-confidence reports, and tracking unknown-coverage areas.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 bg-[#050D18] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-[#20D9F2]" />
            <span className="font-semibold text-white">NEERVISION</span> — {t.brand.tagline}
          </div>
          <div>Chennai Flood Intelligence Prototype • Demo / Simulated Data</div>
        </div>
      </footer>
    </div>
  );
};
