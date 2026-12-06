import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ShieldAlert } from 'lucide-react';
import type { FloodGrid, FloodReport, VerificationStatus } from '../types/neervision';
import { severityToColor } from '../services/intelligenceEngine';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface AuthorityCommandCentreProps {
  lang: Language;
  reports: FloodReport[];
  grids: FloodGrid[];
  onUpdateStatus: (id: string, status: VerificationStatus) => void;
}

const TIME_SERIES_DEMO = [
  { time: '14:00', reports: 4 },
  { time: '15:00', reports: 9 },
  { time: '16:00', reports: 18 },
  { time: '17:00', reports: 27 },
  { time: '18:00', reports: 34 },
  { time: '19:00', reports: 42 },
];

export const AuthorityCommandCentre: React.FC<AuthorityCommandCentreProps> = ({
  lang,
  reports,
  grids,
  onUpdateStatus,
}) => {
  const t = translations[lang].authority;
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const verifiedCount = reports.filter((r) => r.verificationStatus === 'verified').length;
  const criticalCount = reports.filter((r) => r.severity === 'critical' || r.severity === 'high').length;
  const unverifiedCount = reports.filter((r) => r.verificationStatus !== 'verified').length;
  const unknownGrids = grids.filter((g) => g.coverageStatus === 'unknown').length;

  const severityChartData = [
    { name: 'Low', count: reports.filter((r) => r.severity === 'low').length },
    { name: 'Moderate', count: reports.filter((r) => r.severity === 'moderate').length },
    { name: 'High', count: reports.filter((r) => r.severity === 'high').length },
    { name: 'Critical', count: reports.filter((r) => r.severity === 'critical').length },
    { name: 'Unknown', count: reports.filter((r) => r.severity === 'unknown').length },
  ];

  const filtered = reports.filter((r) =>
    statusFilter === 'all' ? true : r.verificationStatus === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">{t.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{t.subtitle}</p>
        </div>
        <span className="text-[11px] px-3 py-1 rounded-full bg-amber-500/15 text-[#FF9F43] border border-amber-500/30 self-start">
          DEMO ANALYTICS • MUNICIPAL CONTROL ROOM
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="nv-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{t.kpis.incoming}</div>
          <div className="text-2xl font-display font-bold text-white mt-1">{reports.length}</div>
        </div>
        <div className="nv-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{t.kpis.verified}</div>
          <div className="text-2xl font-display font-bold text-[#27D7A0] mt-1">{verifiedCount}</div>
        </div>
        <div className="nv-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{t.kpis.critical}</div>
          <div className="text-2xl font-display font-bold text-[#FF4D5A] mt-1">{criticalCount}</div>
        </div>
        <div className="nv-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{t.kpis.unverified}</div>
          <div className="text-2xl font-display font-bold text-[#FF9F43] mt-1">{unverifiedCount}</div>
        </div>
        <div className="nv-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{t.kpis.insufficient}</div>
          <div className="text-2xl font-display font-bold text-slate-300 mt-1">{unknownGrids}</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="nv-panel rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Flood Reports Over Time (Demo)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TIME_SERIES_DEMO}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E324A" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#101D2D', borderColor: '#20D9F2' }} />
                <Area type="monotone" dataKey="reports" stroke="#20D9F2" fill="#20D9F2" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="nv-panel rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Severity Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E324A" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#101D2D', borderColor: '#20D9F2' }} />
                <Bar dataKey="count" fill="#FF9F43" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Operational Triage Table */}
      <div className="nv-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#FF9F43]" />
            Incoming Reports &amp; Human-in-the-Loop Review
          </h3>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#07111F] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
          >
            <option value="all">All Statuses</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending</option>
            <option value="flagged_review">Flagged for Review</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 pr-3">Report ID</th>
                <th className="py-2.5 pr-3">Location</th>
                <th className="py-2.5 pr-3">Depth Band</th>
                <th className="py-2.5 pr-3">Confidence</th>
                <th className="py-2.5 pr-3">Age</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-3 font-mono text-[#20D9F2]">{r.id}</td>
                  <td className="py-3 pr-3 text-white font-medium">{r.locationName}</td>
                  <td className="py-3 pr-3">
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${severityToColor(r.severity)}20`,
                        color: severityToColor(r.severity),
                      }}
                    >
                      {r.depthBand}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-slate-300">{r.confidence}%</td>
                  <td className="py-3 pr-3 text-slate-400">{r.timestamp}</td>
                  <td className="py-3 pr-3 capitalize text-slate-300">
                    {r.verificationStatus.replace('_', ' ')}
                  </td>
                  <td className="py-3 flex items-center gap-2">
                    <button
                      onClick={() => onUpdateStatus(r.id, 'verified')}
                      className="px-2 py-1 rounded bg-emerald-500/15 text-[#27D7A0] hover:bg-emerald-500/25 text-[11px] font-semibold cursor-pointer"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => onUpdateStatus(r.id, 'flagged_review')}
                      className="px-2 py-1 rounded bg-amber-500/15 text-[#FF9F43] hover:bg-amber-500/25 text-[11px] font-semibold cursor-pointer"
                    >
                      Flag
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
