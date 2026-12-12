// Known false matches in the title crosswalk. Block the specific pair so a
// corrected O*NET code can supply activities on a later data refresh.
const mismatchedActivities: Record<string, string> = {
  "architects": "15-1241.00",
  "brickmasons-blockmasons-and-stonemasons": "39-9011.00",
  "cooks": "35-1011.00",
  "diesel-service-technicians-and-mechanics": "49-3023.00",
  "film-and-video-editors-and-camera-operators": "27-3041.00",
  "gaming-services-occupations": "39-1013.00",
  "heavy-vehicle-and-mobile-equipment-service-technicians": "49-3092.00",
  "kindergarten-and-elementary-school-teachers": "25-2056.00",
  "police-and-detectives": "33-1012.00",
  "quality-control-inspectors": "19-4099.01",
  "railroad-occupations": "39-9011.00",
  "retail-sales-workers": "41-1011.00",
  "teacher-assistants": "31-9091.00",
  "telecommunications-equipment-installers-and-repairers-except-line-installers": "15-2099.01",
  "water-transportation-occupations": "53-4099.00",
};

export function hasActivityMismatch(slug: string, code?: string) {
  return !!code && mismatchedActivities[slug] === code;
}

// These are the four map outcomes. They are independent of the five-factor
// score. Do not infer an outcome from a score cutoff.
export const occupationOutcomes: Record<string, string> = {
  "automation-risk": "Higher task automation potential",
  reorganize: "Tasks may change",
  grow: "Demand could grow",
  "less-change": "Less change expected",
};

interface ActivityInput {
  slug: string;
  onetCode?: string;
  onetCodes?: string[];
  onetCoverage?: number;
  tasks?: { importance: number }[];
}

// A blended profile has no single O*NET code. Check every component and
// don't treat missing ratings or a fabricated equal-weight mix as evidence.
export function hasActivityData(profile: ActivityInput): boolean {
  const { slug, onetCode, onetCodes, onetCoverage, tasks } = profile;
  if (onetCoverage !== undefined && !(onetCoverage >= 0.5 && onetCoverage <= 1)) return false;
  const codes = onetCodes ?? (onetCode ? [onetCode] : []);
  if (!codes.length || codes.some(code => !code)) return false;
  // A gaming supervisor can be one contributor to the weighted gaming blend,
  // but should never stand in for the entire occupation.
  if (codes.some(code => hasActivityMismatch(slug, code)
    && !(slug === "gaming-services-occupations" && codes.length > 1))) return false;
  return !!tasks?.length && tasks.every(t => t.importance >= 1 && t.importance <= 5);
}
