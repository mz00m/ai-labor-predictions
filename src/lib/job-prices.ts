// BLS, Table 1, U.S. city average, all items CPI-U, unadjusted, 1982–84 = 100.
// Match both May OEWS reference periods, without rounding intermediate dollars.
export const mayCpi = {
  2022: { index: 292.296, release: "https://www.bls.gov/news.release/archives/cpi_06102022.htm" },
  2025: { index: 321.465, release: "https://www.bls.gov/news.release/archives/cpi_06112025.htm" },
};

export function inMay2025Dollars(wage2022: number | null) {
  return wage2022 == null ? null : wage2022 * mayCpi[2025].index / mayCpi[2022].index;
}
