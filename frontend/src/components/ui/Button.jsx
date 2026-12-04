import { Link } from "react-router-dom";

const variants = {
	primary: "border-accent bg-surface-1 text-fg shadow-glow hover:bg-surface-2",
	secondary: "border-line bg-surface-2 text-fg hover:border-accent",
	ghost: "border-transparent text-accent-soft hover:bg-surface-2",
};

export default function Button({
	variant = "primary",
	type = "button",
	to,
	className = "",
	...props
}) {
	const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-4 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;

	if (to != null) return <Link {...props} to={to} className={classes} />;
	return <button {...props} type={type} className={classes} />;
}
