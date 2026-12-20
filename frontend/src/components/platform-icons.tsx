import { useId } from "react";

export function XIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.9 3H21l-6.78 7.74L22.2 21h-6.24l-4.89-6.38L5.47 21H2.34l7.25-8.28L2.8 3h6.4l4.42 5.84L17.9 3zm-1.1 16.13h1.72L8.28 4.77H6.44L16.8 19.13z" />
    </svg>
  );
}

export function InstagramIcon({
  className = "size-7",
  monochrome = false,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  const gradientId = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke={monochrome ? "currentColor" : `url(#${gradientId})`}
      strokeWidth="1.9"
      className={className}
    >
      {!monochrome && (
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#feda75" />
            <stop offset="35%" stopColor="#fa7e1e" />
            <stop offset="65%" stopColor="#d62976" />
            <stop offset="100%" stopColor="#962fbf" />
          </linearGradient>
        </defs>
      )}
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.2"
        cy="6.8"
        r="0.7"
        fill={monochrome ? "currentColor" : "#d62976"}
        stroke="none"
      />
    </svg>
  );
}

export function FacebookIcon({
  className = "size-7",
  monochrome = false,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={monochrome ? "currentColor" : "#1877F2"}
      className={className}
    >
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.87.27-1.5 1.6-1.5H16V4.9c-.28-.04-1.2-.13-2.3-.13-2.27 0-3.83 1.4-3.83 3.95V11H7.5v3h2.37v7h3.63z" />
    </svg>
  );
}

export function LinkedInIcon({
  className = "size-7",
  monochrome = false,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={monochrome ? "currentColor" : "#0A66C2"}
      className={className}
    >
      <path d="M6.94 8.5H4V20h2.94zM5.47 7.1a1.72 1.72 0 1 0 0-3.44 1.72 1.72 0 0 0 0 3.44zM20 13.42c0-3.28-1.75-4.82-4.08-4.82-1.88 0-2.72 1.04-3.2 1.77V8.5H9.78V20h2.94v-6.1c0-1.63.77-2.6 2.1-2.6 1.22 0 1.94.82 1.94 2.6V20H20z" />
    </svg>
  );
}

export function ThreadsIcon({ className = "size-7" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${className} shrink-0`}
    >
      <path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z" />
    </svg>
  );
}
