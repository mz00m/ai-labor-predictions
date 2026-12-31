import Link from "next/link";
import LinkArrow from "@/components/LinkArrow";
import styles from "@/app/HomeEditorial.module.css";
import { curatedPicks, currentFeaturedWeek } from "@/lib/weekly-editorial";

// Curated links replace the news wire on the cover; the archive holds the full context.
const featuredReads = curatedPicks(currentFeaturedWeek);

export default function FeaturedReads() {
  return (
    <section aria-labelledby="research-brief" className={styles.readsRail}>
      <div className={styles.readsRailHeader}>
        <h2 id="research-brief">Top reads</h2>
        <Link href="/learn/reading-list#weekly-top-reads" className={styles.readsArchive}>All reads <LinkArrow /></Link>
      </div>
      <ol className={styles.readsRailList}>
        {featuredReads.map((a) => (
          <li key={a.url}>
            <a href={a.url}>{a.title} <LinkArrow /></a>
          </li>
        ))}
      </ol>
    </section>
  );
}
