/** A small drawn branch; decoration only. */
export function Sprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 35C20 33 40 25 58 7" />
      <path d="M15 33C9 28 9 22 11 18c5 3 7 9 4 15Z" />
      <path d="M26 29c-6-5-6-12-4-17 6 4 8 11 4 17Z" />
      <path d="M37 23c-5-5-5-12-2-17 6 4 7 11 2 17Z" />
      <path d="M21 32c6-3 13-2 17 2-5 4-12 3-17-2Z" />
      <path d="M33 26c6-4 13-3 17 0-5 4-12 4-17 0Z" />
      <path d="M45 18c5-4 11-4 15-1-4 4-10 4-15 1Z" />
      <path d="M50 14c-2-5 0-9 4-12 3 4 2 9-4 12Z" />
    </svg>
  )
}
