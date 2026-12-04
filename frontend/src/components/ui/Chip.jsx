export default function Chip({ className = "", ...props }) {
	return (
		<span
			{...props}
			className={`inline-flex items-center rounded-chip bg-surface-2 px-2.5 py-1 font-mono text-xs text-accent-soft ${className}`}
		/>
	);
}
