export type DepthBand =
  | 'Ankle level'
  | 'Knee level'
  | 'Waist level'
  | 'Above waist'
  | 'Uncertain / insufficient visual evidence';

export type FloodSeverity = 'low' | 'moderate' | 'high' | 'critical' | 'unknown';

export type VerificationStatus = 'verified' | 'pending' | 'flagged_review' | 'insufficient';

export type VehicleType = 'two_wheeler' | 'car' | 'ambulance' | 'delivery_van' | 'bus';

export interface DetectedObject {
  id: string;
  label: 'person' | 'car';
  confidence: number;
  bbox: [number, number, number, number]; // [x%, y%, width%, height%]
  submergedFraction: number; // 0 to 1
  waterlineVisible: boolean;
}

export interface FloodReport {
  id: string;
  locationName: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  depthBand: DepthBand;
  severity: FloodSeverity;
  confidence: number; // 0 - 100
  detectedObjects: DetectedObject[];
  submergedFraction: number | null;
  imageQuality: 'Good' | 'Fair' | 'Poor (Low Light / Blur)';
  verificationStatus: VerificationStatus;
  reportSource: 'citizen_web' | 'whatsapp_demo' | 'emergency_team';
  supportingReports: number;
  freshnessStatus: 'Fresh (< 30m)' | 'Recent (< 2h)' | 'Stale (> 2h)';
  description?: string;
  isDemoData: boolean;
}

export interface FloodGrid {
  gridId: string;
  areaName: string;
  center: [number, number];
  bounds: [[number, number], [number, number]];
  estimatedDepthBand: DepthBand;
  severity: FloodSeverity;
  confidence: number;
  supportingReportCount: number;
  latestReportTime: string;
  freshnessStatus: string;
  coverageStatus: 'adequate' | 'sparse' | 'unknown';
}

export interface VehicleProfile {
  vehicleType: VehicleType;
  labelEn: string;
  labelTa: string;
  configurableDepthThresholdCm: number; // Illustrative demo threshold
  maxSafeSeverity: FloodSeverity;
  safetyMarginCm: number;
  thresholdSource: string;
}

export interface RoadSegment {
  segmentId: string;
  name: string;
  coordinates: [number, number][];
  floodSeverity: FloodSeverity;
  depthBand: DepthBand;
  confidence: number;
  lastUpdated: string;
}

export interface RouteResult {
  id: string;
  label: string;
  origin: string;
  destination: string;
  vehicleType: VehicleType;
  distanceKm: number;
  durationMin: number;
  floodExposureScore: number; // 0 - 100
  affectedSegmentsCount: number;
  unknownSegmentsCount: number;
  riskLevel: 'low' | 'caution' | 'high' | 'provisional';
  roadSegments: RoadSegment[];
  explanation: string;
  isProvisional: boolean;
}

export interface CVAnalysisResult {
  isDemoInference: boolean;
  depthBand: DepthBand;
  severity: FloodSeverity;
  confidence: number;
  detectedObjects: DetectedObject[];
  imageQuality: 'Good' | 'Fair' | 'Poor (Low Light / Blur)';
  waterlineVisible: boolean;
  explanation: string;
  uncertaintyWarning: string;
  insufficientEvidence: boolean;
}
