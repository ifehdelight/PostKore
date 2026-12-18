import { useId } from "react";

export function XIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.9 3H21l-6.78 7.74L22.2 21h-6.24l-4.89-6.38L5.47 21H2.34l7.25-8.28L2.8 3h6.4l4.42 5.84L17.9 3zm-1.1 16.13h1.72L8.28 4.77H6.44L16.8 19.13z" />
    </svg>
  );
}

export function InstagramIcon({ className = "size-7" }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke={`url(#${gradientId})`}
      strokeWidth="1.9"
      className={className}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#feda75" />
          <stop offset="35%" stopColor="#fa7e1e" />
          <stop offset="65%" stopColor="#d62976" />
          <stop offset="100%" stopColor="#962fbf" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.7" fill="#d62976" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ className = "size-7" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#1877F2" className={className}>
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.87.27-1.5 1.6-1.5H16V4.9c-.28-.04-1.2-.13-2.3-.13-2.27 0-3.83 1.4-3.83 3.95V11H7.5v3h2.37v7h3.63z" />
    </svg>
  );
}

export function LinkedInIcon({ className = "size-7" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#0A66C2" className={className}>
      <path d="M6.94 8.5H4V20h2.94zM5.47 7.1a1.72 1.72 0 1 0 0-3.44 1.72 1.72 0 0 0 0 3.44zM20 13.42c0-3.28-1.75-4.82-4.08-4.82-1.88 0-2.72 1.04-3.2 1.77V8.5H9.78V20h2.94v-6.1c0-1.63.77-2.6 2.1-2.6 1.22 0 1.94.82 1.94 2.6V20H20z" />
    </svg>
  );
}

export function ThreadsIcon({ className = "size-7" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      className={className}
    >
      <path d="M12 3.5c4.8 0 8.5 3.4 8.5 8.2 0 4.4-3.2 7.8-7.4 7.8-3.5 0-6-2-6-4.9 0-2.7 2.1-4.7 4.8-4.7 2.2 0 3.9 1.5 3.9 3.6 0 1.8-1.2 3.1-2.8 3.1-1.3 0-2.2-.9-2.2-2.1" />
      <path d="M12.2 10.2c.3 3.2 1 5.8 2.3 8" />
    </svg>
  );
}
