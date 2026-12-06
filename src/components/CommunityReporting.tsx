import React, { useState } from 'react';
import { Camera, CheckCircle2, Clock, LocateFixed, MessageSquare } from 'lucide-react';
import type { FloodReport } from '../types/neervision';
import { createReportFromAnalysis, runDemoCVInference, severityToColor } from '../services/intelligenceEngine';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface CommunityReportingProps {
  lang: Language;
  reports: FloodReport[];
  onAddReport: (report: FloodReport) => void;
}

export const CommunityReporting: React.FC<CommunityReportingProps> = ({
  lang,
  reports,
  onAddReport,
}) => {
  const t = translations[lang].community;
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 13.0475, lng: 80.2425 });
  const [imagePreview, setImagePreview] = useState<string>(
    'https://images.unsplash.com/photo-1600336153113-d66c79de3e91?auto=format&fit=crop&w=800&q=80'
  );
  const [submittedRef, setSubmittedRef] = useState<FloodReport | null>(null);

  const handleDetectLocation = () => {
    setLocation('T. Nagar — Panagal Park (GPS Detected Demo)');
    setCoords({ lat: 13.0418, lng: 80.2341 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const analysis = runDemoCVInference('knee');
    const newReport = createReportFromAnalysis({
      locationName: location || 'Chennai — Citizen Report',
      imageUrl: imagePreview,
      latitude: coords.lat,
      longitude: coords.lng,
      analysis,
      description,
    });
    onAddReport(newReport);
    setSubmittedRef(newReport);
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-white">{t.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Citizen Submission Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 nv-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Quick Citizen Report</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-[#20D9F2] border border-cyan-500/30">
              Mobile-First
            </span>
          </div>

          <label className="block rounded-xl overflow-hidden aspect-video bg-[#07111F] border border-slate-700 relative cursor-pointer group">
            <img src={imagePreview} alt="Citizen flood preview" className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition">
              <span className="px-3 py-1.5 rounded-lg bg-[#07111F] text-xs font-semibold text-[#20D9F2] flex items-center gap-1.5">
                <Camera className="w-4 h-4" /> Change Photo
              </span>
            </div>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setImagePreview(URL.createObjectURL(f));
              }}
            />
          </label>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-slate-300">Location / Street</label>
              <button
                type="button"
                onClick={handleDetectLocation}
                className="text-[11px] text-[#20D9F2] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <LocateFixed className="w-3 h-3" /> Detect GPS
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="e.g. Velachery Main Road, Chennai"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-[#07111F] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#20D9F2]"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Optional Description</label>
            <textarea
              rows={2}
              placeholder="Water rising near bus stop..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#07111F] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#20D9F2]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#20D9F2] hover:bg-[#38E1F8] text-[#07111F] font-bold text-sm transition cursor-pointer"
          >
            {t.submitBtn}
          </button>

          {submittedRef && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1">
              <div className="flex items-center gap-1.5 text-[#27D7A0] font-bold">
                <CheckCircle2 className="w-4 h-4" /> Report Submitted: {submittedRef.id}
              </div>
              <div className="text-slate-300">
                Estimated Band: <strong>{submittedRef.depthBand}</strong> • Status:{' '}
                <strong className="capitalize">{submittedRef.verificationStatus}</strong>
              </div>
            </div>
          )}

          {/* WhatsApp Integration Mockup */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#27D7A0]" />
              WhatsApp Bot Reporting (UI Mockup)
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              API Ready
            </span>
          </div>
        </form>

        {/* Community Feed */}
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-semibold text-slate-300">{t.feedTitle}</h2>
          <div className="grid sm:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {reports.map((r) => (
              <div key={r.id} className="nv-panel rounded-xl p-3 space-y-2.5">
                <div className="rounded-lg overflow-hidden aspect-video bg-[#07111F]">
                  <img src={r.imageUrl} alt={r.locationName} className="w-full h-full object-cover" />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold text-white line-clamp-1">{r.locationName}</div>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0"
                    style={{
                      backgroundColor: `${severityToColor(r.severity)}20`,
                      color: severityToColor(r.severity),
                    }}
                  >
                    {r.depthBand}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {r.timestamp}
                  </span>
                  <span className="capitalize text-[#20D9F2]">{r.verificationStatus.replace('_', ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
