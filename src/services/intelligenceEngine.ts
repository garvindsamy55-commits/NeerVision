import type {
  CVAnalysisResult,
  DepthBand,
  FloodReport,
  FloodSeverity,
  RoadSegment,
  RouteResult,
  VehicleProfile,
} from '../types/neervision';
import { SAMPLE_ROAD_SEGMENTS } from '../data/chennaiDemoData';

const SEVERITY_DEPTH_CM: Record<FloodSeverity, number> = {
  low: 12,
  moderate: 30,
  high: 55,
  critical: 85,
  unknown: 999, // Unknown is never treated as safe
};

export function severityToColor(severity: FloodSeverity): string {
  switch (severity) {
    case 'low':
      return '#27D7A0';
    case 'moderate':
      return '#FACC15';
    case 'high':
      return '#FF9F43';
    case 'critical':
      return '#FF4D5A';
    case 'unknown':
    default:
      return '#64748B';
  }
}

export function depthBandToSeverity(band: DepthBand): FloodSeverity {
  switch (band) {
    case 'Ankle level':
      return 'low';
    case 'Knee level':
      return 'moderate';
    case 'Waist level':
      return 'high';
    case 'Above waist':
      return 'critical';
    default:
      return 'unknown';
  }
}

/**
 * MODULE A & B: Modular Computer Vision & Depth Estimation Interface.
 * In production, this calls the FastAPI + YOLO/SAM/VLM endpoint.
 * In demo mode, it provides clearly labelled illustrative inference.
 */
export function runDemoCVInference(scenarioKey: string): CVAnalysisResult {
  if (scenarioKey === 'insufficient') {
    return {
      isDemoInference: true,
      depthBand: 'Uncertain / insufficient visual evidence',
      severity: 'unknown',
      confidence: 24,
      detectedObjects: [],
      imageQuality: 'Poor (Low Light / Blur)',
      waterlineVisible: false,
      explanation:
        'Insufficient visual evidence to estimate flood depth. No reliable reference object (person or car) or clear waterline was detected.',
      uncertaintyWarning:
        'NEERVISION never fabricates depth estimates when visual evidence is missing. Please upload a clearer photo with a visible reference object.',
      insufficientEvidence: true,
    };
  }

  if (scenarioKey === 'ankle') {
    return {
      isDemoInference: true,
      depthBand: 'Ankle level',
      severity: 'low',
      confidence: 78,
      detectedObjects: [
        {
          id: 'det-1',
          label: 'car',
          confidence: 0.89,
          bbox: [24, 46, 42, 32],
          submergedFraction: 0.14,
          waterlineVisible: true,
        },
      ],
      imageQuality: 'Good',
      waterlineVisible: true,
      explanation:
        'Detected 1 passenger car with ~14% lower-tire submergence. Waterline is visible below the wheel hub, indicating approximate ankle-level accumulation.',
      uncertaintyWarning:
        'Single-image depth estimation is approximate (band-level only, not centimetre-exact).',
      insufficientEvidence: false,
    };
  }

  if (scenarioKey === 'waist') {
    return {
      isDemoInference: true,
      depthBand: 'Waist level',
      severity: 'high',
      confidence: 87,
      detectedObjects: [
        {
          id: 'det-1',
          label: 'car',
          confidence: 0.93,
          bbox: [16, 42, 38, 36],
          submergedFraction: 0.56,
          waterlineVisible: true,
        },
        {
          id: 'det-2',
          label: 'person',
          confidence: 0.86,
          bbox: [64, 34, 15, 46],
          submergedFraction: 0.51,
          waterlineVisible: true,
        },
      ],
      imageQuality: 'Good',
      waterlineVisible: true,
      explanation:
        'Multi-object evidence fusion: 1 car (~56% submerged, water above wheel arches) and 1 person (~51% submerged). Consistent with waist-level flooding.',
      uncertaintyWarning:
        'Depth band is an illustrative estimate based on standard object proportions.',
      insufficientEvidence: false,
    };
  }

  // Default / Knee level
  return {
    isDemoInference: true,
    depthBand: 'Knee level',
    severity: 'moderate',
    confidence: 82,
    detectedObjects: [
      {
        id: 'det-1',
        label: 'person',
        confidence: 0.91,
        bbox: [40, 30, 18, 52],
        submergedFraction: 0.32,
        waterlineVisible: true,
      },
    ],
    imageQuality: 'Good',
    waterlineVisible: true,
    explanation:
      'Detected 1 pedestrian with ~32% lower-body submergence. Waterline sits near the knee joint, indicating moderate knee-level flooding.',
    uncertaintyWarning:
      'Single-image depth estimation is approximate (band-level only, not centimetre-exact).',
    insufficientEvidence: false,
  };
}

/**
 * MODULE C: Report Validation & Creation
 */
export function createReportFromAnalysis(params: {
  locationName: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  analysis: CVAnalysisResult;
  description?: string;
}): FloodReport {
  const id = `NV-CHN-${Math.floor(1050 + Math.random() * 8900)}`;
  return {
    id,
    locationName: params.locationName || 'Chennai — Citizen Submission',
    imageUrl: params.imageUrl,
    latitude: params.latitude,
    longitude: params.longitude,
    timestamp: 'Just now',
    depthBand: params.analysis.depthBand,
    severity: params.analysis.severity,
    confidence: params.analysis.confidence,
    detectedObjects: params.analysis.detectedObjects,
    submergedFraction: params.analysis.detectedObjects[0]?.submergedFraction ?? null,
    imageQuality: params.analysis.imageQuality,
    verificationStatus: params.analysis.insufficientEvidence
      ? 'flagged_review'
      : params.analysis.confidence >= 80
      ? 'verified'
      : 'pending',
    reportSource: 'citizen_web',
    supportingReports: 1,
    freshnessStatus: 'Fresh (< 30m)',
    description: params.description,
    isDemoData: true,
  };
}

/**
 * MODULE E: Vehicle-Aware Route Intelligence
 */
export function calculateVehicleAwareRoutes(
  origin: string,
  destination: string,
  vehicle: VehicleProfile,
  segments: RoadSegment[] = SAMPLE_ROAD_SEGMENTS
): { routeA: RouteResult; routeB: RouteResult } {
  const shortestSegments = [segments[0], segments[2]]; // Includes Velachery Main Road (High)
  const altSegments = [segments[0], segments[3]]; // Uses OMR Perungudi Bypass (Low)

  const evaluateSegments = (segs: RoadSegment[]) => {
    let affected = 0;
    let unknown = 0;
    let maxDepthCm = 0;

    segs.forEach((s) => {
      if (s.floodSeverity === 'unknown') {
        unknown += 1;
      } else if (s.floodSeverity !== 'low') {
        affected += 1;
      }
      const estCm = SEVERITY_DEPTH_CM[s.floodSeverity];
      if (s.floodSeverity !== 'unknown' && estCm > maxDepthCm) {
        maxDepthCm = estCm;
      }
    });

    const exceedsThreshold = maxDepthCm > vehicle.configurableDepthThresholdCm;
    return { affected, unknown, maxDepthCm, exceedsThreshold };
  };

  const evalA = evaluateSegments(shortestSegments);
  const evalB = evaluateSegments(altSegments);

  const routeA: RouteResult = {
    id: 'ROUTE-A',
    label: 'Shortest Route',
    origin,
    destination,
    vehicleType: vehicle.vehicleType,
    distanceKm: 8.4,
    durationMin: 24,
    floodExposureScore: evalA.exceedsThreshold ? 88 : 42,
    affectedSegmentsCount: evalA.affected,
    unknownSegmentsCount: evalA.unknown,
    riskLevel: evalA.exceedsThreshold ? 'high' : 'caution',
    roadSegments: shortestSegments,
    explanation: evalA.exceedsThreshold
      ? `Avoid for ${vehicle.labelEn}: passes through Velachery Main Road (Waist level ~55 cm), exceeding your configured ${vehicle.configurableDepthThresholdCm} cm threshold.`
      : `Passable with caution for ${vehicle.labelEn}, though moderate/high water segments are present.`,
    isProvisional: evalA.unknown > 0,
  };

  const routeB: RouteResult = {
    id: 'ROUTE-B',
    label: 'Flood-Aware Alternative',
    origin,
    destination,
    vehicleType: vehicle.vehicleType,
    distanceKm: 11.2,
    durationMin: 29,
    floodExposureScore: 18,
    affectedSegmentsCount: evalB.affected,
    unknownSegmentsCount: evalB.unknown,
    riskLevel: evalB.unknown > 0 ? 'provisional' : 'low',
    roadSegments: altSegments,
    explanation: `Recommended for ${vehicle.labelEn}: detours via OMR Perungudi Bypass (Ankle level ~12 cm), staying within your ${vehicle.configurableDepthThresholdCm} cm threshold (+5 min travel time).`,
    isProvisional: true,
  };

  return { routeA, routeB };
}
