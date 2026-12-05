const STEP_OPTIONS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000];

function getNiceStep(maxValue) {

  return STEP_OPTIONS.find((step) => step * 3 >= maxValue) ?? Math.ceil(maxValue / 3);

}

export default function BarChart({
  data,
  restLabel = "Rest",
  ariaLabel,
}) {

  if (data.length === 0) {
    return null;
  }

  const maxValue = Math.max(0, ...data.map((item) => item.value));

  const step = getNiceStep(maxValue);
  const yMax = step * 3;

  const ticks = [yMax, step * 2, step, 0];

  const columns = { gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` };

  return (

    <div role="img" aria-label={ariaLabel} className="flex flex-row items-start gap-3 pt-5">

      <div className="hidden flex-col justify-between font-mono text-[10px] text-muted lg:flex lg:h-56">
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>

      <div className="min-w-0 flex-1">

        <div className="grid h-36 gap-2 lg:h-56" style={columns}>
          {data.map((item) => {

            const heightPercent = Math.max((item.value / yMax) * 100, 4);
            const isRest = item.value === 0;

            return (

              <div key={item.label} className="relative flex h-full items-end">

                <div
                  className={`relative w-full rounded-t-lg ${
                    item.highlight ? "bg-accent shadow-glow" : "bg-line"
                  }`}
                  style={{ height: `${heightPercent}%` }}
                >

                  <span
                    className={`absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap ${
                      item.highlight
                        ? "text-xs font-semibold"
                        : "hidden font-mono text-[10px] text-muted lg:block"
                    }`}
                  >

                    {isRest ? restLabel : item.value}

                  </span>

                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-2 grid gap-2" style={columns}>

          {data.map((item) => (
            <span
              key={item.label}
              className={`text-center font-mono text-[10px] ${
                item.highlight ? "text-accent" : "text-muted"
              }`}
            >
              <span className="lg:hidden">{item.shortLabel ?? item.label}</span>
              <span className="hidden lg:inline">{item.label}</span>
            </span>
          ))}

        </div>

      </div>
    </div>
  );
}