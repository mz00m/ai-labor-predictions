export interface ForecastVintage {
  date: string;
  value: number;
  url: string;
}

const hub = "https://www.metaculus.com/labor-hub/";
const job = (slug: string) => hub + "jobs/" + slug + "/";

// Dated readings saved separately from the live, continuously updated hub.
// Compare only the same population, baseline and target year.
export const forecastHistories = {
  "overall-us-displacement": {
    label: "U.S. employment",
    points: [
      { date: "2026-04-20", value: -1.9, url: hub },
      { date: "2026-08-10", value: -1.3, url: hub },
      { date: "2026-12-13", value: -1.2, url: hub },
    ],
  },
  "financial-services-displacement": {
    label: "U.S. financial specialist jobs",
    points: [
      { date: "2026-04-20", value: -8.1, url: hub },
      { date: "2026-12-14", value: -3.7, url: job("financial-specialists") },
    ],
  },
} satisfies Record<string, {label: string; points: ForecastVintage[]}>;
