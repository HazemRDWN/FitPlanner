import { useId } from "react";
import Field from "./Field";

export default function SelectField({
	id,
	label,
	error,
	options,
	children,
	className = "",
	...props
}) {
	const generatedId = useId();
	const inputId = id ?? generatedId;

	return (
		<Field id={inputId} label={label} error={error} className={className}>
			<select
				{...props}
				{...Field.controlProps(inputId, error, props["aria-describedby"])}
			>
				{children}
				{options?.map(({ value, label: optionLabel }) => (
					<option key={value} value={value}>
						{optionLabel}
					</option>
				))}
			</select>
		</Field>
	);
}
