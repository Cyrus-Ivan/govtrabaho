export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden focusable="false">
      <rect width="64" height="64" rx="14" fill="#0038a8" />
      <path d="M20 14h17l9 9v27a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" fill="#fff" />
      <path d="M37 14v9h9" fill="#d1ecff" />
      <rect x="22" y="31" width="18" height="3" rx="1.5" fill="#005df5" />
      <rect x="22" y="38" width="14" height="3" rx="1.5" fill="#005df5" />
      <circle cx="44" cy="46" r="9" fill="#ecb706" />
      <path
        d="m40 46 3 3 5-6"
        stroke="#0038a8"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
