import { useId } from "react";
import type { GeoFeature } from "./MapCanvas";
import styles from "./MapCanvas.module.css";

export default function LocalBoundaries({ counties, metros, fill, onCounty, onHover }: {
  counties: GeoFeature[];
  metros: GeoFeature[];
  fill: (fips: string) => string;
  onCounty: (fips: string) => void;
  onHover: (id: string, event: React.MouseEvent) => void;
}) {
  const clip = useId();
  return (
    <g className={styles.detail} data-local-boundaries="">
      {counties.map(c => (
        <path key={c.id} data-county={c.id} aria-label={c.name} d={c.d}
          className={styles.county} fill={fill(c.id)}
          onMouseMove={evt => onHover(c.id, evt)}
          onClick={() => onCounty(c.id)}
        />
      ))}
      {/* Use the union of the visible counties for clipping. The state
          outlines use a different coastline and metro borders cross states. */}
      <defs>
        <clipPath id={clip}>
          <path d={counties.map(c => c.d).join("")} />
        </clipPath>
      </defs>
      <g fill="none" pointerEvents="none" clipPath={`url(#${clip})`} aria-hidden="true">
        {metros.map(m => (
          <path key={m.id} data-metro={m.id} d={m.d} stroke="#172f50"
            strokeWidth={1.65} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </g>
  );
}
