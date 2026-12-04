export default function Field({ id, label, error, className, children }) {
	return (
		<div className={`min-w-0 ${className}`}>
			<label htmlFor={id} className="mb-1.5 block font-semibold">
				{label}
			</label>
			{children}
			{error && (
				<p id={`${id}-error`} className="mt-1 text-sm text-error">
					{error}
				</p>
			)}
		</div>
	);
}

Field.controlProps = (id, error, description) => ({
	id,
	"aria-invalid": Boolean(error),
	"aria-describedby":
		[description, error && `${id}-error`].filter(Boolean).join(" ") ||
		undefined,
	className:
		"min-h-12 w-full rounded-control border border-line bg-surface-2 px-3 text-fg placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft aria-invalid:border-error",
});
