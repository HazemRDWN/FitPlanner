const RADIUS = 43;
const STROKE_WIDTH = 14;
const GAP = 0.8;

export default function DonutChart({
  data,
  centerLabel = "Sets",
  ariaLabel,
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  let offset = 0;
  const segments = data.map((item) => {

    const percent = total === 0 ? 0 : (item.value / total) * 100;

    const segment = {

      ...item,
      percent,
      length: Math.max(percent - GAP, 0),
      offset: -offset

    };

    offset += percent;
    return segment;

  });

  return (
    <div role="img" aria-label={ariaLabel} className="flex flex-row items-center gap-6">

      <div className="relative size-36 shrink-0">

        <svg viewBox="0 0 100 100" className="size-full -rotate-90">

          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            className="stroke-line"
          />

          {segments.map((segment) => (
            <circle
              key={segment.label}
              cx="50"
              cy="50"
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE_WIDTH}
              stroke={segment.color}

              pathLength="100"

              strokeDasharray={`${segment.length} ${100 - segment.length}`}
              strokeDashoffset={segment.offset}
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-bold leading-none">{total}</span>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
            {centerLabel}
          </span>
        </div>

      </div>

      <ul className="flex flex-1 flex-col gap-3 text-sm">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-3">

            <span
              className="size-3.5 rounded-[4px]"
              style={{ backgroundColor: segment.color }}
            ></span>
            <span>{segment.label}</span>
            <span className="ml-auto text-muted">{Math.round(segment.percent)}%</span>
            
          </li>
        ))}
      </ul>

    </div>
  );
}