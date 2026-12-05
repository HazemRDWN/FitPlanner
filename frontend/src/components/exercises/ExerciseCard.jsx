import { Link } from "react-router-dom";

const DIFFICULTY_DOT = {

  Beginner: "bg-info",
  Intermediate: "bg-success",
  Advanced: "bg-accent",
  
};

export default function ExerciseCard({
  exercise,
  isAdded = false,
  onAdd,
  onEdit,
  onDelete,
}) {
  const { id, name, muscle, equipment, difficulty, image, custom } = exercise;

  const dotColor = DIFFICULTY_DOT[difficulty] ?? "bg-muted";

  const badge = (

    <p className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold">
      <span className={`size-1.5 rounded-full ${dotColor}`}></span>
      {difficulty}
    </p>

  );

  return (

    <article className="flex items-center gap-3 rounded-control bg-surface-2 p-3 lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-hidden lg:p-0">

      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-control bg-surface-1 lg:h-36 lg:w-full lg:rounded-none">

        {image && <img src={image} alt="" className="size-full object-cover" />}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1 lg:w-full lg:flex-none lg:gap-3 lg:p-4">

        <div className="flex flex-row items-start justify-between gap-2">

          <div className="flex flex-col gap-1">

            <h2 className="font-display text-[14px] font-bold leading-[1.3] lg:text-[16px]">
              <Link to={`/exercises/${id}`}>{name}</Link>
            </h2>

            <p className="font-mono text-muted text-[12px] leading-[1.2]">
              {muscle} · {equipment}
            </p>

            <div className="lg:hidden">{badge}</div>
          </div>

          <div className="hidden rounded-chip bg-surface-1 px-2 py-1 lg:block">{badge}</div>
        </div>

        <div className="hidden flex-row gap-2 lg:flex">
          <Link
            to={`/exercises/${id}`}
            className="flex min-h-10 flex-[2] items-center justify-center rounded-control bg-surface-1 px-4 text-sm font-semibold"
          >
            View details
          </Link>

          <button
            type="button"
            onClick={() => onAdd(exercise)}
            className={
              isAdded
                ? "flex min-h-10 flex-1 items-center justify-center rounded-control border-2 border-transparent bg-surface-1 px-4 text-sm font-semibold text-success"
                : "flex min-h-10 flex-1 items-center justify-center rounded-control border-2 border-accent bg-surface-1 px-4 text-sm font-semibold shadow-glow"
            }
          >
            {isAdded ? "Added" : "+ Add"}
          </button>
        </div>

        {custom && (onEdit || onDelete) && (
          <div className="hidden flex-row gap-2 lg:flex">
            {onEdit && (
              <button type="button" onClick={() => onEdit(exercise)} className="flex min-h-9 flex-1 items-center justify-center rounded-control bg-surface-1 px-3 text-xs font-semibold">
                Edit
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={() => onDelete(exercise)} className="flex min-h-9 flex-1 items-center justify-center rounded-control border-2 border-error bg-surface-1 px-3 text-xs font-semibold text-error">
                Delete
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onAdd(exercise)}
        aria-label={isAdded ? `${name} is in your routine` : `Add ${name} to routine`}
        className={
          isAdded
            ? "flex size-11 shrink-0 items-center justify-center rounded-control border-2 border-transparent bg-surface-1 text-lg font-semibold text-success lg:hidden"
            : "flex size-11 shrink-0 items-center justify-center rounded-control border-2 border-accent bg-surface-1 text-xl font-semibold shadow-glow lg:hidden"
        }
      >
        {isAdded ? "✓" : "+"}
      </button>

    </article>

  );
}