/**
 * The same paths serve the navigation and the static Next image routes.
 * Only the home link supplies the CSS class that starts the intro.
 */
export default function Compass({
  size,
  introClass,
}: {
  size: number;
  introClass?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 128 128"
      className={introClass}
    >
      <g data-rotor="" fill="#4231ED">
        <path d="M112.4416 44A59 59 0 1 1 84 15.5584V30L43.5 52L21 107L76 84.5L98 44Z" />
        <circle cx="59" cy="69" r="9.2" />
        {introClass && (
          /* Close the rim around the needle until the bearing comes into view. */
          <path
            data-rim=""
            opacity="0"
            d="M82 14.668A59 59 0 0 1 113.332 46H97L98 44L100 28L84 30L82 31Z"
          />
        )}
      </g>
      <rect data-bearing="" x="96" y="4" width="28" height="28" fill="#FF5A40" />
    </svg>
  );
}
