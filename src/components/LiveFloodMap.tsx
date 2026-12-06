import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Clock,
  Eye,
  Filter,
  Info,
  Layers,
  LocateFixed,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import type { FloodGrid, FloodReport } from '../types/neervision';
import { CHENNAI_CENTER, EMERGENCY_FACILITIES } from '../data/chennaiDemoData';
import { severityToColor } from '../services/intelligenceEngine';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface LiveFloodMapProps {
  lang: Language;
  reports: FloodReport[];
  grids: FloodGrid[];
}

type MapFilter = 'all' | 'recent' | 'high_risk' | 'verified' | 'unknown';

export const LiveFloodMap: React.FC<LiveFloodMapProps> = ({ lang, reports, grids }) => {
  const t = translations[lang].map;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [activeFilter, setActiveFilter] = useState<MapFilter>('all');
  const [showEmergency, setShowEmergency] = useState(true);
  const [selectedReport, setSelectedReport] = useState<FloodReport | null>(reports[0] || null);
  const [isTrackingLive, setIsTrackingLive] = useState(false);
  const [liveCoords, setLiveCoords] = useState<[number, number] | null>(null);
  const [locationNote, setLocationNote] = useState<string | null>(null);
  const liveLayerRef = useRef<L.LayerGroup | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const filteredReports = reports.filter((r) => {
    if (activeFilter === 'recent') return r.freshnessStatus.includes('Fresh');
    if (activeFilter === 'high_risk') return r.severity === 'high' || r.severity === 'critical';
    if (activeFilter === 'verified') return r.verificationStatus === 'verified';
    if (activeFilter === 'unknown') return r.severity === 'unknown';
    return true;
  });

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: CHENNAI_CENTER,
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | NEERVISION Demo',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    liveLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // Render Flood Grid Cells
    grids.forEach((grid) => {
      const color = severityToColor(grid.severity);
      const rect = L.rectangle(grid.bounds, {
        color,
        weight: 1.5,
        fillColor: color,
        fillOpacity: grid.severity === 'unknown' ? 0.18 : 0.24,
        dashArray: grid.severity === 'unknown' ? '4 4' : undefined,
      });
      rect.bindTooltip(
        `<div style="font-size:12px;"><strong>${grid.areaName}</strong><br/>Depth: ${grid.estimatedDepthBand}<br/>Confidence: ${grid.confidence}%</div>`,
        { sticky: true }
      );
      rect.addTo(group);
    });

    // Render Flood Report Markers
    filteredReports.forEach((report) => {
      const color = severityToColor(report.severity);
      const marker = L.circleMarker([report.latitude, report.longitude], {
        radius: report.severity === 'critical' ? 11 : 9,
        color: '#07111F',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      });

      marker.on('click', () => {
        setSelectedReport(report);
      });

      marker.bindTooltip(`${report.locationName} (${report.depthBand})`, {
        direction: 'top',
      });
      marker.addTo(group);
    });

    // Render Emergency Facilities
    if (showEmergency) {
      EMERGENCY_FACILITIES.forEach((fac) => {
        const marker = L.circleMarker(fac.coords, {
          radius: 7,
          color: '#20D9F2',
          weight: 2,
          fillColor: '#07111F',
          fillOpacity: 1,
        });
        marker.bindTooltip(`<strong>${fac.type}:</strong> ${fac.name}`);
        marker.addTo(group);
      });
    }
  }, [filteredReports, grids, showEmergency]);

  // Render Live User Location Marker
  useEffect(() => {
    const liveGroup = liveLayerRef.current;
    const map = mapInstanceRef.current;
    if (!liveGroup || !map) return;
    liveGroup.clearLayers();

    if (liveCoords) {
      L.circle(liveCoords, {
        radius: 220,
        color: '#20D9F2',
        weight: 1,
        fillColor: '#20D9F2',
        fillOpacity: 0.15,
      }).addTo(liveGroup);

      L.circleMarker(liveCoords, {
        radius: 8,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: '#20D9F2',
        fillOpacity: 1,
      })
        .bindTooltip('Your Live Location', { permanent: false, direction: 'top' })
        .addTo(liveGroup);

      map.panTo(liveCoords, { animate: true });
    }
  }, [liveCoords]);

  const toggleLiveLocation = () => {
    if (isTrackingLive) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsTrackingLive(false);
      setLiveCoords(null);
      setLocationNote(null);
      return;
    }

    setIsTrackingLive(true);
    if ('geolocation' in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          setLiveCoords([pos.coords.latitude, pos.coords.longitude]);
          setLocationNote(`Live GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        },
        () => {
          // Fallback to simulated Chennai location if permission denied or unavailable
          setLiveCoords([13.0418, 80.2341]);
          setLocationNote('Demo Live Location (T. Nagar, Chennai)');
        },
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
    } else {
      setLiveCoords([13.0418, 80.2341]);
      setLocationNote('Demo Live Location (T. Nagar, Chennai)');
    }
  };

  const verifiedCount = reports.filter((r) => r.verificationStatus === 'verified').length;
  const highRiskCount = reports.filter((r) => r.severity === 'high' || r.severity === 'critical').length;
  const unknownCount = grids.filter((g) => g.severity === 'unknown').length;

  return (
    <div className="space-y-4">
      {/* Header & Compact Analytics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">{t.title}</h1>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-[#FF9F43] border border-amber-500/30">
              DEMO DATA
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Chennai, Tamil Nadu • OpenStreetMap + NEERVISION Grid Aggregation
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <div className="nv-panel-subtle rounded-lg px-3 py-2">
            <div className="text-xs text-slate-400">{t.metrics.total}</div>
            <div className="text-base font-bold text-white">{reports.length}</div>
          </div>
          <div className="nv-panel-subtle rounded-lg px-3 py-2">
            <div className="text-xs text-slate-400">{t.metrics.verified}</div>
            <div className="text-base font-bold text-[#27D7A0]">{verifiedCount}</div>
          </div>
          <div className="nv-panel-subtle rounded-lg px-3 py-2">
            <div className="text-xs text-slate-400">{t.metrics.highRisk}</div>
            <div className="text-base font-bold text-[#FF4D5A]">{highRiskCount}</div>
          </div>
          <div className="nv-panel-subtle rounded-lg px-3 py-2">
            <div className="text-xs text-slate-400">{t.metrics.unknown}</div>
            <div className="text-base font-bold text-slate-300">{unknownCount}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-[#20D9F2]" />
          {(
            [
              ['all', t.filters.all],
              ['recent', t.filters.recent],
              ['high_risk', t.filters.highRisk],
              ['verified', t.filters.verified],
              ['unknown', t.filters.unknown],
            ] as [MapFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeFilter === key
                  ? 'bg-[#20D9F2] text-[#07111F] font-semibold'
                  : 'bg-[#101D2D] text-slate-300 hover:bg-[#16273C] border border-slate-700/60'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={toggleLiveLocation}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              isTrackingLive
                ? 'bg-[#20D9F2] text-[#07111F] shadow-md shadow-cyan-500/25'
                : 'bg-[#101D2D] text-[#20D9F2] hover:bg-[#16273C] border border-cyan-500/35'
            }`}
          >
            <LocateFixed className={`w-3.5 h-3.5 ${isTrackingLive ? 'animate-pulse' : ''}`} />
            {isTrackingLive
              ? lang === 'ta'
                ? 'நேரலை இடம் கண்காணிக்கப்படுகிறது'
                : 'Tracking Live Location'
              : lang === 'ta'
              ? 'என் நேரலை இடத்தைக் குறிக்கவும்'
              : 'Mark My Live Location'}
          </button>

          {locationNote && (
            <span className="text-[11px] font-mono text-[#20D9F2] bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/25">
              {locationNote}
            </span>
          )}

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showEmergency}
              onChange={(e) => setShowEmergency(e.target.checked)}
              className="accent-[#20D9F2]"
            />
            Show Hospitals &amp; Relief Hubs
          </label>
        </div>
      </div>

      {/* Map + Inspector Grid */}
      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 nv-panel rounded-2xl overflow-hidden relative min-h-[460px] lg:min-h-[540px]">
          <div ref={mapContainerRef} className="w-full h-full min-h-[460px] lg:min-h-[540px]" />

          {/* Legend Overlay */}
          <div className="absolute bottom-3 left-3 z-[400] nv-panel rounded-xl p-3 max-w-xs text-[11px] space-y-1.5">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#20D9F2]" /> Flood Severity Legend
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#27D7A0]" /> {t.legend.low}
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" /> {t.legend.moderate}
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF9F43]" /> {t.legend.high}
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D5A]" /> {t.legend.critical}
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-[#64748B]" /> {t.legend.unknown}
            </div>
          </div>
        </div>

        {/* Marker Intelligence Panel */}
        <div className="lg:col-span-4 nv-panel rounded-2xl p-5 flex flex-col justify-between">
          {selectedReport ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono text-[#20D9F2]">{selectedReport.id}</span>
                  <h3 className="font-display font-bold text-base text-white mt-0.5">
                    {selectedReport.locationName}
                  </h3>
                </div>
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                  style={{
                    backgroundColor: `${severityToColor(selectedReport.severity)}20`,
                    color: severityToColor(selectedReport.severity),
                    border: `1px solid ${severityToColor(selectedReport.severity)}50`,
                  }}
                >
                  {selectedReport.severity}
                </span>
              </div>

              <div className="rounded-xl overflow-hidden aspect-video bg-[#07111F] border border-slate-800">
                <img
                  src={selectedReport.imageUrl}
                  alt={selectedReport.locationName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-[#07111F]/70 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400">{t.panel.depthBand}</div>
                  <div className="font-semibold text-white mt-0.5">{selectedReport.depthBand}</div>
                </div>
                <div className="bg-[#07111F]/70 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400">{t.panel.confidence}</div>
                  <div className="font-semibold text-[#20D9F2] mt-0.5">
                    {selectedReport.confidence}% (Demo)
                  </div>
                </div>
                <div className="bg-[#07111F]/70 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400">{t.panel.supporting}</div>
                  <div className="font-semibold text-white mt-0.5">
                    {selectedReport.supportingReports} reports
                  </div>
                </div>
                <div className="bg-[#07111F]/70 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400">{t.panel.freshness}</div>
                  <div className="font-semibold text-white mt-0.5">
                    {selectedReport.freshnessStatus}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5" /> {t.panel.timestamp}
                  </span>
                  <span>{selectedReport.timestamp}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5" /> {t.panel.verification}
                  </span>
                  <span className="capitalize font-medium text-[#27D7A0]">
                    {selectedReport.verificationStatus.replace('_', ' ')}
                  </span>
                </div>
                <div className="pt-1">
                  <div className="text-slate-400 mb-1 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" /> {t.panel.objects}
                  </div>
                  {selectedReport.detectedObjects.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedReport.detectedObjects.map((obj) => (
                        <span
                          key={obj.id}
                          className="px-2 py-0.5 rounded bg-cyan-500/15 text-[#20D9F2] border border-cyan-500/30 text-[11px]"
                        >
                          {obj.label} ({Math.round(obj.submergedFraction * 100)}% submerged)
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-amber-400 text-[11px]">
                      No reliable reference object detected
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 py-12">
              <MapPin className="w-8 h-8 text-[#20D9F2] mb-2" />
              <p className="text-sm">{t.panel.selectPrompt}</p>
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5 text-[#20D9F2] shrink-0" />
            <span>Unknown areas are shaded gray and are never assumed safe.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
