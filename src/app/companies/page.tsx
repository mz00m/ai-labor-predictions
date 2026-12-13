import type { Metadata } from "next";
import Link from "next/link";
import CompanyReports from "./CompanyReports";
import styles from "./Companies.module.css";

export const metadata: Metadata = {
  title: "AI and jobs by company",
  description: "Compare job gains, new hires, AI startup launches and job cuts in company filings and announcements.",
  alternates: { canonical: "/companies" },
};

export default function CompaniesPage() {
  return (
    <div className={styles.page}>
      <header>
        <h1 className="publication-title">Who’s hiring as AI spreads?</h1>
      </header>
      <CompanyReports />
      <footer className={styles.footer}>
        <details>
          <summary>How we chose these examples</summary>
          <p>We checked filings, company announcements and interviews. These examples cover employers building or using AI. They can’t tell us how many jobs AI caused companies to add or cut.</p>
          <p>Job gains count growth in a company or team. Hiring can include replacements. A job cut requires an announcement or report from the employer. New firms have publicly launched.</p>
          <p>Staff counts cover the whole company worldwide unless we name a team or location. Each report covers its own time period.</p>
        </details>
        <nav aria-label="Related research">
          <Link href="/growth">U.S. job gains and new firms</Link>
          <Link href="/signals">Compare industries</Link>
          <Link href="/predictions/labor-market-watch">U.S. hiring and layoffs</Link>
          <Link href="/suggest">Suggest a source</Link>
        </nav>
      </footer>
    </div>
  );
}
