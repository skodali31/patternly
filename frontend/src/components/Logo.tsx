/** The Patternly mark, a pinwheel quilt block (same shape as public/favicon.svg), and wordmark. */
export default function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <clipPath id="logo-clip">
          <rect width="32" height="32" rx="8" />
        </clipPath>
        <g clipPath="url(#logo-clip)">
          <rect width="32" height="32" fill="#fffdfa" />
          <path d="M16 16 0 0h16ZM16 16l16 16H16Z" fill="#1b45bd" />
          <path d="M16 16 32 0v16ZM16 16 0 32V16Z" fill="#f4b41f" />
          <circle cx="16" cy="16" r="3.6" fill="#d83a25" />
        </g>
      </svg>
      Patternly
    </span>
  )
}
