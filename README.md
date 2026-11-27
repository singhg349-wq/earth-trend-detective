# TrendTrace

Compare two places on a globe and explore how their rainfall, air temperature, aerosol optical depth or topsoil moisture changes over time. For each available full record, TrendTrace estimates the rate of change and tests whether the observed trend is statistically significant.

Gurshmeer Singh developed the idea and built TrendTrace independently for the **NASA Space Apps Challenge 2026** (*Be An Earth System Trend Detective!*).

- **Live Web App:** https://trendtrace.earth-trend-detective-frontend.workers.dev
- **Guided Present Mode (7 scenes):** https://trendtrace.earth-trend-detective-frontend.workers.dev/?present=1
- **Presentation Deck:** [deck/TrendTrace.pdf](deck/TrendTrace.pdf)

| Regional Inspector & Diagnostics | Side-by-Side Comparison |
|---|---|
| ![TrendTrace inspector view](deck/assets/ui_peru.png) | ![TrendTrace comparison view](deck/assets/ui_compare.png) |

## Problem

Two regions can have similar warming rates but different year-to-year variability. A slope describes how fast the record changes. A trend test asks whether the sequence shows consistent evidence of an increase or decrease.

## What It Does

- **Click anywhere on the 3D globe** for rainfall, 2 m air temperature, aerosol (haze), or soil-moisture trends over up to 47 years, with Sen's slope and a significance test adjusted for correlation between years. The browser reads the inference stored in each tile or computes it from the series when the tile omits it.
- **Plain-language "Why" cards** explain each result and state explicitly when serial autocorrelation affects significance.
- **Anti-p-hacking custom year ranges:** selecting a sub-period shows descriptive slopes and means while intentionally withholding p-values.
- **El Nino & natural variability explorer:** 921 three-month RONI/ONI seasons (1950–2026), 574 monthly sea-surface-temperature anomaly rasters, a 1991–2020 normal-year climatology, and six linear-detrended composite impact maps framed strictly as *associated with*, not *caused by*.
- **Guided 7-scene Present mode (`?present=1`):** walks through Alberta warming, Amazon drying, Jakarta haze, and Indonesian rainfall teleconnections with synchronized camera transitions.

## How It Works

```text
NASA / NOAA NetCDF archive (231.3 GB, 8,970 files)
   -> Python ETL (xarray, netCDF4, numpy, scipy)
   -> 11,055 static JSON tiles (250.65 MB) at 1° x 1° across 5 seasons
   -> Cloudflare Workers / Pages edge CDN
   -> React 19 + MapLibre GL client: decadal slopes and full-record trend tests
```

## Datasets

| Metric | Product | Coverage | Resolution | Reference |
|---|---|---|---|---|
| Rainfall | NASA GPCP v3.3 (`sat_gauge_precip`) | 1983–2025 (43 yrs) | 1.0° (native 0.5°) | `10.5067/MEASURES/GPCP/DATA306` |
| Temperature | NASA MERRA-2 `M2TMNXSLV` v5.12.4 (`T2M`) | 1980–2026 (47 yrs) | 1.0° (native 0.5° x 0.625°) | `10.5067/AP1B0BA5PD2K` |
| Aerosols (Haze) | NASA MERRA-2 `M2TMNXAER` v5.12.4 (`TOTEXTTAU`) | 1980–2026 (47 yrs) | 1.0° (native 0.5° x 0.625°) | `10.5067/FH9A0MLJPC7N` |
| Soil Moisture | NASA GLDAS Noah v2.1 (`SoilMoi0_10cm`) | 2000–2026 (27 yrs) | 1.0° (land) | `10.5067/LWTYSMP3VM5Z` |
| SST Anomaly | NOAA ERSST v6 | 1979–2026 (574 mo) | 2.0° | `10.1175/JCLI-D-23-0707.1` |
| ENSO Index | NOAA CPC RONI / ONI | 1950–2026 (921 seasons) | Regional | NOAA Climate Prediction Center |

## Statistical Methodology & Verification

- **Sen's slope estimator** paired with **Mann-Kendall** rank trend testing.
- **Hamed & Rao (1998)** variance correction up to 3 lags to account for serial correlation in detrended ranks.
- A second Mann-Kendall test on a lag-one prewhitened series checks sensitivity to serial dependence. The slope interval assumes independent years and can be too narrow when years are correlated.
- **Benjamini-Hochberg FDR control** (`q = 0.10`) on global overlays and selectable significance thresholds (`p < 0.01`, `0.05`, `0.10`).
- **317 Vitest tests** and **180 pytest tests**, including **26/26 parity tests** confirming browser TypeScript math matches Python SciPy/Statsmodels references within `1e-6`.
- **NASA Giovanni cross-check:** GPCP regional rainfall trends verified against NASA Giovanni extractions for Peru and Indonesia (see [docs/GIOVANNI_CHECK.md](docs/GIOVANNI_CHECK.md)).

### Scientific Honesty Notes

- **Pre-2000 aerosols:** MERRA-2 assimilates MODIS aerosol optical depth starting around 2000; earlier land AOD estimates are primarily model-driven, and the inspector flags this boundary.
- **GLDAS splice audit:** GLDAS v2.0 and v2.1 overlap from 2000–2014 with a systematic `+0.469 kg/m²` offset (`3.75 kg/m²` RMSE), so v2.0 was deliberately excluded rather than creating an artificial trend.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, MapLibre GL, WebGL canvas overlays
- **Edge Deployment:** Cloudflare Workers / Pages (`frontend/wrangler.jsonc`)
- **Data Pipeline & Reference Service:** Python 3.12, xarray, netCDF4, SciPy, pandas, FastAPI
- **Testing:** Vitest, pytest

## How to Run

### Prerequisites

- Node.js 20+ and npm (for the web app)
- Python 3.12 (optional, for data ETL scripts and Python test suite)

### Web App

```bash
git clone https://github.com/singhg349-wq/earth-trend-detective.git
cd earth-trend-detective/frontend
npm install
npm run dev
```

Open `http://localhost:5173` (or `http://localhost:5173/?present=1` for Present mode).

### Tests

```bash
# Frontend (317 tests, including TypeScript/Python statistical parity)
(cd frontend && npm run prebuild && npm test)

# Python reference & validation suite (180 tests)
pytest
```

## Data credits

NASA GES DISC distributes the rainfall, temperature, aerosol and soil-moisture products. NOAA supplies the sea-surface temperature and ENSO records. See the [source notes](docs/SOURCES.md) for dataset provenance and the [submission credits](docs/submission/03_data_credits_and_disclosure.md) for software, map data and disclosures.

## Limitations

- Precomputed 1° x 1° tiles trade fine local spatial resolution for instant zero-backend browser performance.
- Statistical trends and ENSO composites measure observational association, not physical causation.

## License

Licensed under the [MIT License](LICENSE).
