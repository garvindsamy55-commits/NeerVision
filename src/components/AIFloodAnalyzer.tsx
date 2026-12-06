import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { CVAnalysisResult, FloodReport } from '../types/neervision';
import { createReportFromAnalysis, runDemoCVInference } from '../services/intelligenceEngine';
import { translations } from '../i18n/translations';
import type { Language } from '../i18n/translations';

interface AIFloodAnalyzerProps {
  lang: Language;
  onPublishReport: (report: FloodReport) => void;
}

const SAMPLE_SCENARIOS = [
  {
    key: 'waist',
    label: 'Velachery (Waist Level)',
    image: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=800&q=80',
    location: 'Velachery Main Road, Chennai',
    lat: 12.9896,
    lng: 80.2179,
  },
  {
    key: 'knee',
    label: 'T. Nagar (Knee Level)',
    image: 'https://images.unsplash.com/photo-1600336153113-d66c79de3e91?auto=format&fit=crop&w=800&q=80',
    location: 'Usman Road, T. Nagar, Chennai',
    lat: 13.0418,
    lng: 80.2341,
  },
  {
    key: 'ankle',
    label: 'Anna Salai (Ankle Level)',
    image: 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=800&q=80',
    location: 'Anna Salai, Chennai',
    lat: 13.0524,
    lng: 80.2508,
  },
  {
    key: 'insufficient',
    label: 'Low-Light / Insufficient Evidence',
    image: 'https://images.unsplash.com/photo-1761252987176-c450c43f5cbb?auto=format&fit=crop&w=800&q=80',
    location: 'Adyar LB Road, Chennai',
    lat: 13.0012,
    lng: 80.2565,
  },
];

export const AIFloodAnalyzer: React.FC<AIFloodAnalyzerProps> = ({ lang, onPublishReport }) => {
  const t = translations[lang].analyzer;

  const [imagePreview, setImagePreview] = useState<string>(SAMPLE_SCENARIOS[0].image);
  const [scenarioKey, setScenarioKey] = useState<string>('waist');
  const [locationName, setLocationName] = useState<string>(SAMPLE_SCENARIOS[0].location);
  const [gpsCoords, setGpsCoords] = useState<string>('12.9896, 80.2179');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStage, setCurrentStage] = useState<number>(-1);
  const [result, setResult] = useState<CVAnalysisResult | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setScenarioKey('knee');
    setResult(null);
    setPublishedId(null);
  };

  const handleSelectSample = (sample: (typeof SAMPLE_SCENARIOS)[0]) => {
    setImagePreview(sample.image);
    setScenarioKey(sample.key);
    setLocationName(sample.location);
    setGpsCoords(`${sample.lat}, ${sample.lng}`);
    setResult(null);
    setPublishedId(null);
  };

  const runAnalysis = () => {
    setIsAnalyzing(true);
    setResult(null);
    setPublishedId(null);
    setCurrentStage(0);

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      if (step < t.stages.length) {
        setCurrentStage(step);
      } else {
        clearInterval(interval);
        setIsAnalyzing(false);
        setResult(runDemoCVInference(scenarioKey));
      }
    }, 320);
  };

  const handlePublish = () => {
    if (!result) return;
    const [latStr, lngStr] = gpsCoords.split(',').map((s) => s.trim());
    const lat = parseFloat(latStr) || 13.0475;
    const lng = parseFloat(lngStr) || 80.2425;

    const newReport = createReportFromAnalysis({
      locationName,
      imageUrl: imagePreview,
      latitude: lat,
      longitude: lng,
      analysis: result,
    });
    onPublishReport(newReport);
    setPublishedId(newReport.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white">{t.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">{t.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-[#FF9F43] border border-amber-500/30 self-start">
          <Cpu className="w-3.5 h-3.5" />
          Demo Inference Mode (YOLO/SAM/VLM Ready)
        </span>
      </div>

      {/* Sample Scenarios */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 mr-1">{t.demoSamples}</span>
        {SAMPLE_SCENARIOS.map((s) => (
          <button
            key={s.key}
            onClick={() => handleSelectSample(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
              scenarioKey === s.key && imagePreview === s.image
                ? 'bg-[#20D9F2]/20 text-[#20D9F2] border border-[#20D9F2]/50'
                : 'bg-[#101D2D] text-slate-300 border border-slate-700/60 hover:bg-[#16273C]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Upload & Controls */}
        <div className="lg:col-span-5 space-y-4">
          <label className="nv-panel rounded-2xl p-6 border-dashed border-2 border-cyan-500/30 hover:border-[#20D9F2] transition flex flex-col items-center justify-center text-center cursor-pointer">
            <Upload className="w-8 h-8 text-[#20D9F2] mb-2" />
            <span className="text-sm font-medium text-white">{t.dropzone}</span>
            <span className="text-xs text-slate-400 mt-1">{t.formats}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div className="nv-panel rounded-2xl p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.locationLabel}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#20D9F2] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full bg-[#07111F] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#20D9F2]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.gpsLabel}
              </label>
              <input
                type="text"
                value={gpsCoords}
                onChange={(e) => setGpsCoords(e.target.value)}
                className="w-full bg-[#07111F] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#20D9F2]"
              />
            </div>

            <button
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className="w-full py-3 rounded-xl bg-[#20D9F2] hover:bg-[#38E1F8] disabled:opacity-50 text-[#07111F] font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {isAnalyzing ? 'Running Pipeline...' : t.analyzeBtn}
            </button>
          </div>

          {/* 7-Stage Pipeline Progress */}
          {(isAnalyzing || result) && (
            <div className="nv-panel rounded-2xl p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-300 mb-2">
                AI Analysis Pipeline
              </div>
              {t.stages.map((stage, idx) => {
                const done = result !== null || idx < currentStage;
                const active = isAnalyzing && idx === currentStage;
                return (
                  <div key={stage} className="flex items-center gap-2.5 text-xs">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#27D7A0] shrink-0" />
                    ) : active ? (
                      <span className="w-4 h-4 rounded-full border-2 border-[#20D9F2] border-t-transparent animate-spin shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                    )}
                    <span className={done ? 'text-white' : active ? 'text-[#20D9F2]' : 'text-slate-500'}>
                      {idx + 1}. {stage}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Before/After Visualization & Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="nv-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#20D9F2]" />
                {result ? 'AI Detection & Waterline Overlay' : 'Uploaded Image Preview'}
              </span>
              {result && (
                <span className="text-[11px] font-mono text-[#20D9F2]">
                  Quality: {result.imageQuality}
                </span>
              )}
            </div>

            <div className="relative rounded-xl overflow-hidden aspect-video bg-[#07111F] border border-slate-800">
              <img
                src={imagePreview}
                alt="Flood analysis preview"
                className="w-full h-full object-cover"
              />

              {/* Bounding Boxes Overlay */}
              {result &&
                result.detectedObjects.map((obj) => (
                  <div
                    key={obj.id}
                    style={{
                      left: `${obj.bbox[0]}%`,
                      top: `${obj.bbox[1]}%`,
                      width: `${obj.bbox[2]}%`,
                      height: `${obj.bbox[3]}%`,
                    }}
                    className="absolute border-2 border-[#20D9F2] bg-[#20D9F2]/10 rounded"
                  >
                    <span className="absolute -top-5 left-0 bg-[#20D9F2] text-[#07111F] text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap">
                      {obj.label} ({Math.round(obj.confidence * 100)}%) •{' '}
                      {Math.round(obj.submergedFraction * 100)}% submerged
                    </span>
                  </div>
                ))}

              {/* Waterline Indicator */}
              {result && result.waterlineVisible && (
                <div className="absolute inset-x-0 top-[66%] border-t-2 border-dashed border-[#FF4D5A] flex justify-end pr-3">
                  <span className="bg-[#FF4D5A] text-white text-[10px] font-bold px-2 py-0.5 rounded -mt-3">
                    WATERLINE: {result.depthBand.toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Analysis Output Card */}
          {result && (
            <div className="nv-panel rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-400">Estimated Depth Band</div>
                  <div
                    className={`font-display text-2xl font-bold ${
                      result.insufficientEvidence ? 'text-slate-300' : 'text-[#FF9F43]'
                    }`}
                  >
                    {result.depthBand}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Illustrative Confidence</div>
                  <div className="font-display text-2xl font-bold text-[#20D9F2]">
                    {result.confidence}%
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed bg-[#07111F]/70 p-3 rounded-xl border border-slate-800">
                {result.explanation}
              </p>

              <div className="flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 p-3 rounded-xl">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{result.uncertaintyWarning}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {publishedId ? (
                  <div className="flex items-center gap-2 text-xs text-[#27D7A0] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Published to Live Chennai Map as {publishedId}
                  </div>
                ) : (
                  <button
                    onClick={handlePublish}
                    className="px-5 py-2.5 rounded-xl bg-[#27D7A0] hover:bg-[#34E8B0] text-[#07111F] font-bold text-xs transition cursor-pointer"
                  >
                    {t.publishBtn}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
