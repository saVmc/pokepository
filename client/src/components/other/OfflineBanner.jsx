import { useEffect, useId, useState } from "react";

const PROBE_MS = 5000;

function Grid({ cellSize = 13, strokeWidth = 1, patternOffset = [0, -1] }) {
  const id = useId().replace(/:/g, "");

  return (
    <svg
      className="offline__grid"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`offline-grid-${id}`}
          x={patternOffset[0] - 1}
          y={patternOffset[1] - 1}
          width={cellSize}
          height={cellSize}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
          />
        </pattern>
      </defs>
      <rect fill={`url(#offline-grid-${id})`} width="100%" height="100%" />
    </svg>
  );
}

function PlugIcon() {
  return (
    <svg
      className="offline__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M9 2v6" />
      <path d="M15 2v6" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0z" />
      <path d="M12 17v5" />
      <path d="m3 3 18 18" />
    </svg>
  );
}

export default function OfflineBanner() {
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let alive = true;

    const report = (isOffline) => {
      if (!alive) return;
      setOffline(isOffline);
      if (isOffline) setHidden(false);
    };

    const probe = async () => {
      if (document.hidden) return;
      try {
        await fetch("/api/me", { method: "HEAD", cache: "no-store" });
        report(false);
      } catch {
        report(true);
      }
    };

    const goneOffline = () => report(true);
    const timer = setInterval(probe, PROBE_MS);

    window.addEventListener("offline", goneOffline);
    window.addEventListener("online", probe);
    document.addEventListener("visibilitychange", probe);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("offline", goneOffline);
      window.removeEventListener("online", probe);
      document.removeEventListener("visibilitychange", probe);
    };
  }, []);

  if (!offline || hidden) return null;

  return (
    <div className="offline" role="status" aria-live="polite">
      <Grid />

      <div className="offline__text">
        <span className="offline__badge">
          <PlugIcon />
        </span>
        <p>
          <strong>You're offline!</strong> The site is read only, a connection
          is required to make changes.
        </p>
      </div>

      <button
        type="button"
        className="offline__retry"
        onClick={() => window.location.reload()}
      >
        Retry
      </button>

      <button
        type="button"
        className="offline__close"
        onClick={() => setHidden(true)}
        aria-label="Dismiss"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>
  );
}
