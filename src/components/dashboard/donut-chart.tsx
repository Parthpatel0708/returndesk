const RADIUS = 62;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 2.5;

export type Slice = {
  label: string;
  value: number;
  text: string;
  stroke: string;
  swatch: string;
};

/**
 * A ring drawn from one circle for each slice. The dash is as long as the slice's share of
 * the ring, and the offset starts it where the slice before it ended.
 */
export function DonutChart({
  slices,
  total,
  unit,
}: {
  slices: Slice[];
  total: string;
  unit: string;
}) {
  const sum = slices.reduce((soFar, slice) => soFar + slice.value, 0);
  const visible = slices.filter((slice) => slice.value > 0);
  const gap = visible.length > 1 ? GAP : 0;
  const startOf = (index: number) =>
    visible
      .slice(0, index)
      .reduce((soFar, slice) => soFar + (slice.value / sum) * LENGTH, 0);

  return (
    <>
      <div className="relative mx-auto mt-5 mb-4 size-44">
        <svg
          aria-hidden
          viewBox="0 0 160 160"
          className="-rotate-90"
          fill="none"
          strokeWidth={22}
        >
          {sum === 0 && (
            <circle cx={80} cy={80} r={RADIUS} className="stroke-line" />
          )}
          {visible.map((slice, index) => {
            const length = Math.max((slice.value / sum) * LENGTH - gap, 1);
            return (
              <circle
                key={slice.label}
                cx={80}
                cy={80}
                r={RADIUS}
                className={slice.stroke}
                strokeDasharray={`${length} ${LENGTH - length}`}
                strokeDashoffset={-startOf(index)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="text-xl font-semibold tabular-nums">{total}</span>
          <span className="text-sm text-ink-soft">{unit}</span>
        </div>
      </div>
      <dl className="space-y-2">
        {slices.map((slice) => (
          <div key={slice.label} className="flex items-center gap-2.5">
            <span aria-hidden className={`size-3 rounded ${slice.swatch}`} />
            <dt>{slice.label}</dt>
            <dd className="ml-auto font-semibold tabular-nums">{slice.text}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
