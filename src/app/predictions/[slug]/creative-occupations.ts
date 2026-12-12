// BLS Table 1.2, 2025–35 employment projections, August 27, 2026.
// Convert published thousands to job counts. Use BLS's percentage column
// directly because each displayed count is rounded to the nearest hundred.
export const projectionSource = "https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm";
export const occupations = [
  { soc: "27-3023", title: "News analysts, reporters, and journalists", change: -5.9,
    jobs2025: 47_100, jobs2035: 44_300, openings: 3_400, profile: "media-and-communication/reporters-correspondents-and-broadcast-news-analysts.htm" },
  { soc: "11-2011", title: "Advertising and promotions managers", change: -3.7,
    jobs2025: 33_200, jobs2035: 31_900, openings: 2_300, profile: "management/advertising-promotions-and-marketing-managers.htm" },
  { soc: "27-1013", title: "Fine artists, including painters, sculptors, and illustrators", change: -2.9,
    jobs2025: 28_900, jobs2035: 28_000, openings: 2_200, profile: "arts-and-design/craft-and-fine-artists.htm" },
  { soc: "27-1024", title: "Graphic designers", change: -1.7,
    jobs2025: 253_100, jobs2035: 248_800, openings: 16_000, profile: "arts-and-design/graphic-designers.htm" },
  { soc: "27-3041", title: "Editors", change: -1.1,
    jobs2025: 105_000, jobs2035: 103_800, openings: 7_900, profile: "media-and-communication/editors.htm" },
  { soc: "27-4021", title: "Photographers", change: -0.7,
    jobs2025: 145_000, jobs2035: 144_000, openings: 10_700, profile: "media-and-communication/photographers.htm" },
  { soc: "27-1014", title: "Special effects artists and animators", change: -0.3,
    jobs2025: 51_900, jobs2035: 51_800, openings: 4_200, profile: "arts-and-design/multimedia-artists-and-animators.htm" },
  { soc: "27-3043", title: "Writers and authors", change: -0.3,
    jobs2025: 140_300, jobs2035: 139_900, openings: 11_900, profile: "media-and-communication/writers-and-authors.htm" },
  { soc: "27-3091", title: "Interpreters and translators", change: 2.0,
    jobs2025: 73_900, jobs2035: 75_400, openings: 6_000, profile: "media-and-communication/interpreters-and-translators.htm" },
  { soc: "27-4032", title: "Film and video editors", change: 3.7,
    jobs2025: 39_400, jobs2035: 40_800, openings: 3_100, profile: "media-and-communication/film-and-video-editors-and-camera-operators.htm" },
  { soc: "27-1011", title: "Art directors", change: 4.2,
    jobs2025: 140_200, jobs2035: 146_000, openings: 12_200, profile: "arts-and-design/art-directors.htm" },
  { soc: "15-1255", title: "Web and digital interface designers", change: 6.0,
    jobs2025: 132_700, jobs2035: 140_800, openings: 8_300, profile: "computer-and-information-technology/web-developers.htm" },
  { soc: "11-2021", title: "Marketing managers", change: 6.9,
    jobs2025: 421_600, jobs2035: 450_800, openings: 34_000, profile: "management/advertising-promotions-and-marketing-managers.htm" },
] as const;

export const limit = Math.ceil(Math.max(...occupations.map(job => Math.abs(job.change))));

export function bar(change: number) {
  const width = Math.abs(change) * 50 / limit;
  return { left: (change < 0 ? 50 - width : 50) + "%", width: width + "%" };
}
