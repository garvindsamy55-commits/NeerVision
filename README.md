# NEERVISION (நீர் + VISION)

> **See the Flood. Measure the Risk. Find the Safer Way.**

**NEERVISION** is an AI-powered urban flood intelligence and vehicle-aware navigation platform. It transforms citizen-submitted street photographs into approximate street-level flood-depth intelligence, validates incoming reports, aggregates them into geospatial flood grids, and recommends safer routes tailored to vehicle-specific water-depth tolerances.

---

## Core Capabilities

| Module | Description | Implementation |
| :--- | :--- | :--- |
| **Landing & Bilingual UI** | Tamil-first (`தமிழ்`) and English (`EN`) interface with instant switching | [translations.ts](src/i18n/translations.ts) |
| **Live Flood Intelligence Map** | Interactive Leaflet + OpenStreetMap dashboard centered on Chennai with color-coded flood grids, report markers, emergency facilities, and live GPS tracking | [LiveFloodMap.tsx](src/components/LiveFloodMap.tsx) |
| **AI Flood Photo Analyzer** | 7-stage CV pipeline with bounding-box & waterline overlays, depth-band estimation (*Ankle, Knee, Waist, Above Waist*), and explicit uncertainty handling | [AIFloodAnalyzer.tsx](src/components/AIFloodAnalyzer.tsx) |
| **Vehicle-Aware Safe Route Planner** | Compares **Route A (Shortest)** vs **Route B (Flood-Aware Alternative)** for Two-Wheelers, Cars, Delivery Vans, Ambulances, and Buses using configurable depth thresholds | [SafeRoutePlanner.tsx](src/components/SafeRoutePlanner.tsx) |
| **Community Flood Reporting** | Mobile-first citizen reporting with GPS detection, reference ID generation, WhatsApp Bot UI mockup, and live community feed | [CommunityReporting.tsx](src/components/CommunityReporting.tsx) |
| **Authority Command Centre** | Municipal control room with KPI cards, Recharts time-series & severity analytics, and human-in-the-loop report triage (`Verify` / `Flag`) | [AuthorityCommandCentre.tsx](src/components/AuthorityCommandCentre.tsx) |

---

## Architecture & Safety Principles

- **No False Precision:** Single-image depth estimation is reported in approximate bands (*Ankle*, *Knee*, *Waist*, *Above Waist*) rather than unsupported centimetre-exact claims.
- **Unknown Is Never Safe:** Grid cells and road segments without recent or sufficient evidence are shaded **gray (`unknown`)** and are never treated as safe.
- **Modular Intelligence Engine:** Computer vision, depth estimation, report validation, and route intelligence are decoupled in [intelligenceEngine.ts](src/services/intelligenceEngine.ts) so live FastAPI, YOLO/SAM/VLM, and OSRM/OpenRouteService backends can be plugged in seamlessly.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4
- **Geospatial & Maps:** Leaflet, OpenStreetMap
- **Data Visualization:** Recharts
- **Icons:** Lucide React

---

## Getting Started

### Prerequisites
- Node.js `v20+`
- npm `v10+`

### Installation & Local Development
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

This repository currently runs in **Demo / Simulation Mode** with illustrative Chennai flood datasets and simulated CV inference:
1. **Computer Vision:** Replace `runDemoCVInference` in `src/services/intelligenceEngine.ts` with a `POST /api/analyze` call to a FastAPI + YOLO/SAM/VLM service.
2. **Routing Engine:** Replace `calculateVehicleAwareRoutes` with live OSRM or OpenRouteService queries penalized by flooded `RoadSegment`s.
3. **Persistence:** Connect `FloodReport` and `FloodGrid` models (`src/types/neervision.ts`) to PostgreSQL + PostGIS.
