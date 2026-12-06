import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Ambulance,
  Bike,
  Bus,
  Car,
  RefreshCw,
  Truck,
} from 'lucide-react';
import { INITIAL_VEHICLE_PROFILES } from '../data/chennaiDemoData';
import { calculateVehicleAwareRoutes } from '../services/intelligenceEngine';
import type { VehicleProfile, VehicleType } from '../types/neervision';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface SafeRoutePlannerProps {
  lang: Language;
}

const VEHICLE_ICONS: Record<VehicleType, React.ReactNode> = {
  two_wheeler: <Bike className="w-4 h-4" />,
  car: <Car className="w-4 h-4" />,
  delivery_van: <Truck className="w-4 h-4" />,
  ambulance: <Ambulance className="w-4 h-4" />,
  bus: <Bus className="w-4 h-4" />,
};

export const SafeRoutePlanner: React.FC<SafeRoutePlannerProps> = ({ lang }) => {
  const t = translations[lang].routing;

  const [origin, setOrigin] = useState('Teynampet (Anna Salai)');
  const [destination, setDestination] = useState('Velachery Bypass');
  const [vehicles, setVehicles] = useState<VehicleProfile[]>(INITIAL_VEHICLE_PROFILES);
  const [selectedType, setSelectedType] = useState<VehicleType>('two_wheeler');
  const [recalcTick, setRecalcTick] = useState(0);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const activeVehicle = useMemo(
    () => vehicles.find((v) => v.vehicleType === selectedType) || vehicles[0],
    [vehicles, selectedType]
  );

  const { routeA, routeB } = useMemo(
    () => calculateVehicleAwareRoutes(origin, destination, activeVehicle),
    [origin, destination, activeVehicle, recalcTick]
  );

  const updateThreshold = (newVal: number) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.vehicleType === selectedType ? { ...v, configurableDepthThresholdCm: newVal } : v
      )
    );
  };

  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;
    const map = L.map(mapRef.current, {
      center: [13.015, 80.232],
      zoom: 12,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap | NEERVISION Routing Demo',
    }).addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = routeLayerRef.current;
    if (!group) return;
    group.clearLayers();

    // Draw Route A (Shortest - often high risk)
    routeA.roadSegments.forEach((seg) => {
      L.polyline(seg.coordinates, {
        color: routeA.riskLevel === 'high' ? '#FF4D5A' : '#FF9F43',
        weight: 5,
        opacity: 0.85,
        dashArray: '6 6',
      })
        .bindTooltip(`Route A: ${seg.name} (${seg.depthBand})`)
        .addTo(group);
    });

    // Draw Route B (Flood-Aware Alternative - Green)
    routeB.roadSegments.forEach((seg) => {
      L.polyline(seg.coordinates, {
        color: '#27D7A0',
        weight: 6,
        opacity: 0.95,
      })
        .bindTooltip(`Route B (Safer): ${seg.name} (${seg.depthBand})`)
        .addTo(group);
    });
  }, [routeA, routeB]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-white">{t.title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.subtitle}</p>
      </div>

      {/* Controls */}
      <div className="nv-panel rounded-2xl p-5 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">{t.origin}</label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full bg-[#07111F] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#20D9F2]"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">{t.destination}</label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-[#07111F] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#20D9F2]"
            />
          </div>
        </div>

        {/* Vehicle Selector */}
        <div>
          <label className="block text-xs text-slate-400 mb-2">{t.vehicleType}</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {vehicles.map((v) => (
              <button
                key={v.vehicleType}
                onClick={() => setSelectedType(v.vehicleType)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  selectedType === v.vehicleType
                    ? 'bg-[#20D9F2]/15 text-[#20D9F2] border-[#20D9F2]'
                    : 'bg-[#07111F]/70 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {VEHICLE_ICONS[v.vehicleType]}
                <span>{lang === 'ta' ? v.labelTa : v.labelEn}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Configurable Threshold Slider */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-300 font-medium">
                Max Permitted Water Depth: <strong className="text-[#20D9F2]">{activeVehicle.configurableDepthThresholdCm} cm</strong>
              </span>
              <span className="text-[11px] text-slate-400">{t.thresholdNote}</span>
            </div>
            <input
              type="range"
              min={10}
              max={75}
              step={5}
              value={activeVehicle.configurableDepthThresholdCm}
              onChange={(e) => updateThreshold(Number(e.target.value))}
              className="w-full accent-[#20D9F2]"
            />
          </div>

          <button
            onClick={() => setRecalcTick((c) => c + 1)}
            className="px-5 py-2.5 rounded-xl bg-[#20D9F2] hover:bg-[#38E1F8] text-[#07111F] font-bold text-xs flex items-center gap-2 transition cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            {t.recalculate}
          </button>
        </div>
      </div>

      {/* Route Comparison + Map */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-4">
          {/* Route A */}
          <div className="nv-panel rounded-2xl p-4 border-l-4 border-l-[#FF4D5A] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#FF4D5A]">{t.routeA}</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/15 text-[#FF4D5A] uppercase font-bold">
                {routeA.riskLevel} RISK
              </span>
            </div>
            <div className="flex gap-4 text-xs text-slate-300">
              <span><strong>{routeA.distanceKm} km</strong></span>
              <span><strong>{routeA.durationMin} min</strong></span>
              <span>Exposure: <strong>{routeA.floodExposureScore}/100</strong></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{routeA.explanation}</p>
          </div>

          {/* Route B */}
          <div className="nv-panel rounded-2xl p-4 border-l-4 border-l-[#27D7A0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#27D7A0]">{t.routeB}</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-[#27D7A0] uppercase font-bold">
                RECOMMENDED
              </span>
            </div>
            <div className="flex gap-4 text-xs text-slate-300">
              <span><strong>{routeB.distanceKm} km</strong></span>
              <span><strong>{routeB.durationMin} min</strong></span>
              <span>Exposure: <strong>{routeB.floodExposureScore}/100</strong></span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{routeB.explanation}</p>
          </div>

          <div className="flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 p-3 rounded-xl">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t.provisionalWarning}</span>
          </div>
        </div>

        <div className="lg:col-span-7 nv-panel rounded-2xl overflow-hidden min-h-[380px]">
          <div ref={mapRef} className="w-full h-full min-h-[380px]" />
        </div>
      </div>
    </div>
  );
};
