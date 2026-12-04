import { useId } from "react";

export default function Checkbox({
	id,
	label,
	error,
	className = "",
	...props
}) {
	const generatedId = useId();
	const inputId = id ?? generatedId;

	return (
		<div className={className}>
			<label
				htmlFor={inputId}
				className="inline-flex min-h-11 cursor-pointer items-center gap-3"
			>
				<input
					{...props}
					id={inputId}
					type="checkbox"
					aria-invalid={Boolean(error)}
					aria-describedby={
						error ? `${inputId}-error` : props["aria-describedby"]
					}
					className="size-5 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
				/>
				<span>{label}</span>
			</label>
			{error && (
				<p id={`${inputId}-error`} className="text-sm text-error">
					{error}
				</p>
			)}
		</div>
	);
}
