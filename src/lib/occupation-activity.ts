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
