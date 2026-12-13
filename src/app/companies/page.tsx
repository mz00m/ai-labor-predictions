import type { Metadata } from "next";
import Link from "next/link";
import CompanyReports from "./CompanyReports";
import styles from "./Companies.module.css";

export const metadata: Metadata = {
  title: "AI and jobs by company",
  description: "See how employers use AI, where they plan to hire and which teams have shrunk. Check each finding against the original report.",
  alternates: { canonical: "/companies" },
};

export default function CompaniesPage() {
  return (
    <div className={styles.page}>
      <header>
        <h1 className="publication-title">Who’s hiring or cutting jobs as AI spreads?</h1>
        <p className="publication-deck">
          Amazon plans to add warehouse staff as it expands robotics. Salesforce stopped filling some support jobs.
        </p>
      </header>
      <CompanyReports />
      <footer className={styles.footer}>
        <details>
          <summary>How we chose these examples</summary>
          <p>We selected companies that described a change in how they work, hire or staff a team. We checked their statements, filings and interviews. These examples can’t tell us how common each change is.</p>
          <p>Staff numbers can fall when workers leave or move to another team. We list job cuts only when employers announced or reported them. AI’s role varies by company.</p>
        </details>
        <nav aria-label="Related research">
          <Link href="/signals">Compare industries</Link>
          <Link href="/predictions/labor-market-watch">U.S. hiring and layoffs</Link>
          <Link href="/suggest">Suggest a source</Link>
        </nav>
      </footer>
    </div>
  );
}
