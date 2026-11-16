import "./thread.css";

/** Hilo de luz que continúa el haz del inicio entre secciones, con una órbita al final. Decorativo. */
export function Thread({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <div className="lp-thread" data-tone={tone} aria-hidden="true">
      <span className="lp-thread-line" />
      <svg
        className="lp-thread-orbit"
        viewBox="0 0 160 40"
        width="160"
        height="40"
        fill="none"
        focusable="false"
      >
        <ellipse className="lp-thread-ring" cx="80" cy="20" rx="72" ry="14" />
        <ellipse
          className="lp-thread-comet"
          cx="80"
          cy="20"
          rx="72"
          ry="14"
          pathLength="100"
          strokeDasharray="6 94"
        />
        <circle className="lp-thread-point" cx="80" cy="6" r="2.5" />
      </svg>
    </div>
  );
}
