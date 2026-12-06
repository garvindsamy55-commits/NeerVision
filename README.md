# NEERVISION (நீர் + VISION)

> **See the Flood. Measure the Risk. Find the Safer Way.**
> An AI-powered urban flood intelligence and vehicle-aware navigation platform built with React, TypeScript, Tailwind CSS, Leaflet, and Recharts.

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-VERCEL-00C9A7?style=for-the-badge&logo=vercel&logoColor=white)](https://neervision-platform.vercel.app/)
[![React](https://img.shields.io/badge/REACT-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TYPESCRIPT-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TAILWIND_CSS-V4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/LEAFLET-MAPS-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)

---

## Mission & Core Positioning

**NEER (நீர்)** represents water, and **VISION** represents intelligent visual perception through artificial intelligence.

> *"Existing flood platforms rely on people to report water depth. NEERVISION uses AI to estimate it from photographs, validates reports using surrounding intelligence, and converts flood information into vehicle-aware safer route decisions."*

**Target Users:**
- Ordinary citizens and daily commuters
- Ambulance and emergency-response teams
- Delivery and logistics fleets
- Municipal disaster-management authorities & traffic departments

---

## Application Modules

| Page / Module | Description | Source |
| :--- | :--- | :--- |
| **Landing Page** | Midnight-navy geospatial UI, Tamil/English toggle, simulated AI bounding-box overlay preview, configurable demo telemetry, and direct CTAs | [LandingPage.tsx](src/components/LandingPage.tsx) |
| **Live Flood Intelligence Map** | Interactive Leaflet + OpenStreetMap dashboard centered on **Chennai, Tamil Nadu** with color-coded flood grids, report markers, emergency facilities, live GPS tracking (`Mark My Live Location`), and click-to-inspect intelligence panels | [LiveFloodMap.tsx](src/components/LiveFloodMap.tsx) |
| **AI Flood Photo Analyzer** | Drag-and-drop image upload (JPG/JPEG/PNG/WEBP), 4 sample flood scenarios, 7-stage CV pipeline progress, bounding-box & waterline overlays, depth-band estimation, and one-click publishing to the live map | [AIFloodAnalyzer.tsx](src/components/AIFloodAnalyzer.tsx) |
| **Vehicle-Aware Safe Route Planner** | Compares **Route A (Shortest)** vs **Route B (Flood-Aware Alternative)** for Two-Wheelers, Cars, Delivery Vans, Ambulances, and Buses using configurable water-depth thresholds | [SafeRoutePlanner.tsx](src/components/SafeRoutePlanner.tsx) |
| **Community Flood Reporting** | Mobile-first citizen submission form with GPS detection, reference ID generation, WhatsApp Bot UI mockup, and live community feed | [CommunityReporting.tsx](src/components/CommunityReporting.tsx) |
| **Authority Command Centre** | Municipal control room with 5 KPI cards, Recharts time-series & severity analytics, and human-in-the-loop report triage (`Verify` / `Flag`) | [AuthorityCommandCentre.tsx](src/components/AuthorityCommandCentre.tsx) |
| **How It Works** | Visual 7-step intelligence pipeline and dedicated Uncertainty, Safety & Limitations documentation | [HowItWorks.tsx](src/components/HowItWorks.tsx) |

---

## Six Independent Intelligence Modules

1. **Module A — Computer Vision:** Reference-object detection (cars, pedestrians), bounding boxes, waterline identification, submerged fraction estimation, and image-quality assessment.
2. **Module B — Depth Estimation:** Maps submerged proportions to approximate depth bands (*Ankle*, *Knee*, *Waist*, *Above Waist*) with multi-object evidence fusion and confidence scoring.
3. **Module C — Report Validation:** Timestamp checks, location consistency, duplicate-image handling, and human-in-the-loop review flags.
4. **Module D — Geospatial Aggregation:** Aggregates GPS reports into Chennai grid cells while preserving `unknown` coverage states.
5. **Module E — Route Intelligence:** Penalizes flooded road segments against vehicle-specific configurable thresholds and explains why alternatives differ.
6. **Module F — Multilingual Access:** Tamil-first (`தமிழ்`) and English (`EN`) interface in [translations.ts](src/i18n/translations.ts).

---

## Safety & Uncertainty Principles

- **No False Precision:** Single-image depth estimation is reported in approximate bands rather than unsupported centimetre-exact claims.
- **Unknown Is Never Safe:** Grid cells and road segments without recent or sufficient evidence are shaded **gray (`unknown`)** and are never treated as safe.
- **Provisional Routing:** Suggested routes are decision-support aids based on configurable vehicle thresholds and are never guaranteed safe.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5, Vite 8, Tailwind CSS v4
- **Geospatial & Maps:** Leaflet, OpenStreetMap
- **Data Visualization:** Recharts
- **Icons:** Lucide React

---

## Getting Started

```bash
git clone https://github.com/garvindsamy55-commits/NeerVision.git
cd NeerVision
npm install
npm run dev
```

### Production Build
```bash
npm run build
```

---

## Demo Mode & Future Integrations

This repository currently runs in **Demo / Simulation Mode** with illustrative Chennai flood datasets ([chennaiDemoData.ts](src/data/chennaiDemoData.ts)) and simulated CV inference ([intelligenceEngine.ts](src/services/intelligenceEngine.ts)):
1. **Computer Vision:** Replace `runDemoCVInference` with a `POST /api/analyze` call to a FastAPI + YOLO/SAM/VLM service.
2. **Routing Engine:** Replace `calculateVehicleAwareRoutes` with live OSRM or OpenRouteService queries penalized by flooded `RoadSegment`s.
3. **Persistence:** Connect `FloodReport` and `FloodGrid` models ([neervision.ts](src/types/neervision.ts)) to PostgreSQL + PostGIS.
