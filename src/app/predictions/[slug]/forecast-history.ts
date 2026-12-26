export interface ForecastVintage {
  date: string;
  value: number;
  url: string;
  note?: string;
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
      {
        date: "2026-12-20",
        value: -2.0,
        url: "https://www.metaculus.com/questions/41307/us-employment-level-change-vs-2025/",
        note: "The median forecast for 2035 was 4.4% fewer jobs than in 2025. The middle 50% of forecasts ranged from −9.5% to +2.5% for 2030 and from −17.6% to +3.8% for 2035.",
      },
      {
        date: "2026-12-22",
        value: -2.0,
        url: "https://www.metaculus.com/questions/41307/us-employment-level-change-vs-2025/",
        note: "The median forecast for 2035 was 4.6% fewer jobs than in 2025. The middle 50% ranged from −9.4% to +2.5% for 2030 and from −17.7% to +3.6% for 2035.",
      },
      {
        date: "2026-12-23",
        value: -1.8,
        url: "https://www.metaculus.com/questions/41307/us-employment-level-change-vs-2025/",
        note: "The median forecast for 2035 was 4.6% fewer jobs than in 2025. The middle 50% ranged from −9.1% to +2.4% for 2030 and from −17.7% to +3.6% for 2035.",
      },
      {
        date: "2026-12-24",
        value: -1.8,
        url: "https://www.metaculus.com/questions/41307/us-employment-level-change-vs-2025/",
        note: "The median forecast for 2035 was 4.9% fewer jobs than in 2025. The middle 50% ranged from −8.4% to +2.1% for 2030 and from −16.9% to +3.0% for 2035.",
      },
      {
        date: "2026-12-25",
        value: -1.7,
        url: "https://www.metaculus.com/questions/41307/us-employment-level-change-vs-2025/",
        note: "The median forecast for 2035 was 4.9% fewer jobs than in 2025. The middle 50% ranged from −8.2% to +2.0% for 2030 and from −16.7% to +2.9% for 2035.",
      },
      {
        date: "2026-12-26",
        value: -1.3,
        url: "https://www.metaculus.com/questions/41307/us-employment-level-change-vs-2025/",
        note: "The median forecast for 2035 was 4.1% fewer jobs than in 2025. The middle 50% ranged from −7.9% to +2.9% for 2030 and from −16.0% to +4.3% for 2035.",
      },
    ],
  },
  "financial-services-displacement": {
    label: "U.S. financial specialist jobs",
    points: [
      { date: "2026-04-20", value: -8.1, url: hub },
      { date: "2026-12-14", value: -3.7, url: job("financial-specialists") },
      {
        date: "2026-12-24",
        value: -5.8,
        url: "https://www.metaculus.com/questions/42612/us-financial-specialists-change-vs-2025/",
        note: "The middle 50% ranged from −18.7% to +2.4%. The forecast covers financial specialists across industries.",
      },
    ],
  },
} satisfies Record<string, {label: string; points: ForecastVintage[]}>;
