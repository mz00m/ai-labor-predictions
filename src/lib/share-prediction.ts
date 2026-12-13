import { chartTitle } from "@/app/predictions/chart-copy";
import { BTOS_SLUG } from "./btos-adoption";
import { chartSeries } from "./prediction-series";
import type { Prediction } from "./types";
import { US_EMPLOYMENT_SLUG, usEmploymentTitle } from "./us-employment-evidence";
import { WAGE_SLUG, wageTitle } from "./wage-evidence";

const sections: Record<Prediction["category"], string> = {
  displacement: "Employment",
  wages: "Wages",
  adoption: "AI adoption",
  signals: "Companies",
  exposure: "AI exposure",
};

export function predictionHeading(prediction: Prediction) {
  const title = prediction.slug === US_EMPLOYMENT_SLUG ? usEmploymentTitle
    : prediction.slug === WAGE_SLUG ? wageTitle : chartTitle(prediction);
  return { title, section: sections[prediction.category] };
}

// Use the survey window or reporting season, not the release date. A chart can
// also track successive forecasts, which must never appear as observed results.
function observation(prediction: Prediction) {
  const point = chartSeries(prediction).at(-1);
  if (point?.dataType !== "observed") return;
  const percent = `${point.value}%`;
  switch (prediction.slug) {
    case BTOS_SLUG: {
      if (!point.referenceStart) return;
      const dates = new Intl.DateTimeFormat("en-US", {
        month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
      });
      const period = dates.formatRange(new Date(point.referenceStart), new Date(point.date)).replace(/\s*–\s*/g, "–");
      return `${percent} of U.S. nonfarm employers · ${period} · Census BTOS`;
    }
    case "genai-work-adoption": {
      // A single FRED vintage can revise several quarters at once.
      const quarter = Math.ceil(Number(point.date.slice(5, 7)) / 3);
      return `${percent} of U.S. workers 18–64 used it for work · Q${quarter} ${point.date.slice(0, 4)} · RPS`;
    }
    case "earnings-call-ai-mentions": {
      // Calls for one earnings season are usually held in the next quarter.
      const season = /^factset-(?:earnings|sp500-ai)-q([1-4])(?:-final)?-(\d{4})$/.exec(point.sourceIds[0]);
      if (season) return `${percent} of S&P 500 earnings calls · Q${season[1]} ${season[2]} · FactSet`;
    }
  }
}

export function predictionShareDetail(prediction: Prediction) {
  return { ...predictionHeading(prediction), note: observation(prediction) };
}
