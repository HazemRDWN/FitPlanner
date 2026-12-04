import { useId } from "react";
import Field from "./Field";

export default function TextField({
	id,
	label,
	error,
	className = "",
	...props
}) {
	const generatedId = useId();
	const inputId = id ?? generatedId;

	return (
		<Field id={inputId} label={label} error={error} className={className}>
			<input
				{...props}
				{...Field.controlProps(inputId, error, props["aria-describedby"])}
			/>
		</Field>
	);
}
