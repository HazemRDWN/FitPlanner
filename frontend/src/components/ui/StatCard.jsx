export default function StatCard({
  label,
  shortLabel,
  value,
  unit,
  highlight,
  note,
  icon,
  className = "",
}) {
  return (

    <div
      className={`relative flex flex-col justify-start gap-3 rounded-control bg-surface-2 p-4 lg:p-5 ${className}`}
    >
      {shortLabel ? (
        <>
          <p className="font-mono text-muted text-[12px] leading-[1] tracking-[2px] lg:hidden">
            {shortLabel}
          </p>
          <p className="hidden font-mono text-muted text-[12px] leading-[1] tracking-[2px] lg:block">
            {label}
          </p>
        </>
      ) : (
        <p className="font-mono text-muted text-[12px] leading-[1] tracking-[2px]">
          {label}
        </p>
      )}

      <div className="flex flex-row items-baseline">
        <p className="font-display text-[30px] font-bold leading-[1] lg:text-[40px]">
          {value}
        </p>

        {unit && (
          <span className="ml-1 font-display text-[20px] font-bold leading-[1] text-muted">
            {unit}
          </span>
        )}
      </div>

      {(highlight || note) && (
        <div className="flex flex-row gap-1">
          {highlight && (
            <p className="font-display text-success text-[12px] leading-[1]">
              {highlight}
            </p>
          )}
          {note && (
            <p className="font-mono text-muted text-[12px] leading-[1]">
              {note}
            </p>
          )}
        </div>
      )}

      {icon && (
        <div className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-control bg-surface-1 p-2">
          {icon}
        </div>
      )}
    </div>

  );
}