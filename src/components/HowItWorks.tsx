import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Cpu,
  Layers,
  MapPin,
  Navigation,
  Ruler,
} from 'lucide-react';

const PIPELINE_STEPS = [
  {
    title: '1. Citizen Photo',
    desc: 'Citizens upload a street flood photo via mobile web or WhatsApp with GPS.',
    icon: <Camera className="w-5 h-5 text-[#20D9F2]" />,
  },
  {
    title: '2. AI Object Detection',
    desc: 'YOLO-compatible vision models detect reference objects (cars, pedestrians).',
    icon: <Cpu className="w-5 h-5 text-[#20D9F2]" />,
  },
  {
    title: '3. Waterline Identification',
    desc: 'Segmentation isolates the water surface and measures object submergence.',
    icon: <Layers className="w-5 h-5 text-[#20D9F2]" />,
  },
  {
    title: '4. Depth-Band Estimation',
    desc: 'Maps submerged fraction to Ankle, Knee, Waist, or Above-Waist bands.',
    icon: <Ruler className="w-5 h-5 text-[#FF9F43]" />,
  },
  {
    title: '5. Report Validation',
    desc: 'Checks image quality, duplicates, and nearby-report agreement.',
    icon: <CheckCircle2 className="w-5 h-5 text-[#27D7A0]" />,
  },
  {
    title: '6. Flood Intelligence Map',
    desc: 'Aggregates into Chennai grid cells while preserving Unknown states.',
    icon: <MapPin className="w-5 h-5 text-[#27D7A0]" />,
  },
  {
    title: '7. Vehicle-Aware Routing',
    desc: 'Recommends safer routes tailored to Two-Wheelers, Cars, or Ambulances.',
    icon: <Navigation className="w-5 h-5 text-[#27D7A0]" />,
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
          How NEERVISION Works
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          End-to-end urban flood intelligence pipeline from street photograph to safer mobility.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PIPELINE_STEPS.map((step, idx) => (
          <div key={step.title} className="nv-panel rounded-2xl p-5 relative flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-[#07111F] border border-slate-800">{step.icon}</div>
              {idx < PIPELINE_STEPS.length - 1 && (
                <ArrowRight className="w-4 h-4 text-slate-600 hidden lg:block" />
              )}
            </div>
            <h3 className="font-display font-bold text-sm text-white">{step.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      {/* Uncertainty & Limitations */}
      <div className="nv-panel rounded-2xl p-6 border-l-4 border-l-[#FF9F43] space-y-3">
        <div className="flex items-center gap-2 text-[#FF9F43] font-display font-bold text-base">
          <AlertTriangle className="w-5 h-5" />
          Uncertainty, Safety &amp; Limitations
        </div>
        <ul className="text-xs sm:text-sm text-slate-300 space-y-2 list-disc pl-5">
          <li>
            <strong>No Centimetre-Level Claims:</strong> A single street photograph cannot guarantee exact centimetre depth; NEERVISION reports approximate depth bands only.
          </li>
          <li>
            <strong>Unknown Is Never Safe:</strong> Areas without recent or sufficient reports are shaded gray and treated as unknown, never as safe.
          </li>
          <li>
            <strong>Provisional Routing:</strong> Suggested routes are decision-support aids based on configurable vehicle thresholds and are never guaranteed safe.
          </li>
          <li>
            <strong>Demo Mode Transparency:</strong> All initial Chennai reports, CV detections, and analytics are clearly labelled sample/demo data until connected to live FastAPI/YOLO/OSRM services.
          </li>
        </ul>
      </div>
    </div>
  );
};
