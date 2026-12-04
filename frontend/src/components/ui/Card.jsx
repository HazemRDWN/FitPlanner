export default function Card({
	as: Element = "div",
	className = "",
	...props
}) {
	return (
		<Element
			{...props}
			className={`rounded-card border border-line bg-surface-1 p-4 sm:p-6 ${className}`}
		/>
	);
}
