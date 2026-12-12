/** A small set of line icons, all drawn on the same 24px grid with the same stroke, so they read as one family. */

interface Props {
  size?: number
  className?: string
}

function Icon({ size = 18, className, children }: Props & { children: React.ReactNode }) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export const Flame = (p: Props) => (
  <Icon {...p}>
    <path d="M12 3c.6 3.1 2.4 4.7 3.9 6.4A6.4 6.4 0 0 1 18 14a6 6 0 0 1-12 0c0-2 .8-3.6 2-4.9.3 1.4 1 2.4 2 2.9C9.6 8.6 10.6 5.4 12 3Z" />
  </Icon>
)

export const Snowflake = (p: Props) => (
  <Icon {...p}>
    <path d="M12 2v20M4.2 7l15.6 10M4.2 17 19.8 7" />
    <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2" />
  </Icon>
)

export const Check = (p: Props) => (
  <Icon {...p}>
    <path d="m5 12.5 4.2 4.2L19 7" />
  </Icon>
)

export const ArrowRight = (p: Props) => (
  <Icon {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
)

export const Lightbulb = (p: Props) => (
  <Icon {...p}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" />
  </Icon>
)

export const Circle = (p: Props) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8" />
  </Icon>
)

export const Calendar = (p: Props) => (
  <Icon {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
  </Icon>
)

export const Github = (p: Props) => (
  <Icon {...p}>
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  </Icon>
)
