import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";
import Checkbox from "../ui/Checkbox";
import TextField from "../ui/TextField";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const linkStyle =
	"rounded-sm font-semibold text-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft";

export default function AuthForm({ isRegister = false }) {
	const { user, login, register } = useAuth();
	const [values, setValues] = useState({
		name: "",
		email: "",
		password: "",
		confirm: "",
		terms: false,
	});
	const [errors, setErrors] = useState({});
	const [submitting, setSubmitting] = useState(false);
	const title = isRegister ? "Sign Up" : "Sign In";

	if (user) return <Navigate to="/dashboard" replace />;

	function update(event) {
		const { name, type, value, checked } = event.target;
		setValues((previous) => ({
			...previous,
			[name]: type === "checkbox" ? checked : value,
		}));
	}

	async function submit(event) {
		event.preventDefault();
		if (submitting) return;
		const next = {};
		if (!values.email.trim()) next.email = "Enter your email address.";
		else if (!emailPattern.test(values.email.trim()))
			next.email = "Enter a valid email address.";
		if (!values.password.trim()) next.password = "Enter your password.";
		else if (values.password.length < 8)
			next.password = "Use at least 8 characters.";

		if (isRegister) {
			if (!values.name.trim()) next.name = "Enter your name.";
			if (!values.confirm) next.confirm = "Confirm your password.";
			else if (values.confirm !== values.password)
				next.confirm = "Passwords must match.";
			if (!values.terms) next.terms = "Accept the terms to create an account.";
		}

		setErrors(next);
		if (Object.keys(next).length) return;
		setSubmitting(true);
		try {
			if (isRegister) {
				if (!(await register(values)))
					setErrors({ email: "An account already uses this email." });
			} else if (!(await login(values.email, values.password))) {
				setErrors({
					credentials: "That email and password do not match an account.",
				});
			}
		} catch (error) {
			setErrors({ credentials: error.message });
		} finally {
			setSubmitting(false);
		}
	}

	return (
		<div className="min-h-dvh lg:grid lg:grid-cols-2">
			<aside className="flex flex-col px-6 pt-7 lg:min-h-dvh lg:bg-surface-1 lg:p-14">
				<Link
					to="/"
					className={`inline-flex min-h-11 w-fit items-center gap-3 no-underline ${linkStyle}`}
					aria-label="FitPlanner home"
				>
					<img
						src="/assets/logo-mark.svg"
						alt=""
						className="size-9 rounded-chip shadow-glow light:hidden"
					/>
					<img
						src="/assets/logo-mark-light.svg"
						alt=""
						className="hidden size-9 light:block"
					/>
					<span className="font-display text-[22px] font-bold text-fg no-underline">
						FITPLANNER
					</span>
				</Link>
				<div className="hidden max-w-xl flex-1 flex-col justify-center gap-6 lg:flex">
					<h2 className="font-display text-6xl font-bold leading-[1.05]">
						{isRegister
							? "Start your first routine today."
							: "Your streak is waiting."}
					</h2>
					<p className="text-lg text-muted">
						{isRegister
							? "Build routines, log your sets, and see your progress."
							: "Log in to resume your routines and see this week’s progress."}
					</p>
				</div>
				<p className="hidden text-sm text-muted lg:block">© 2026 FitPlanner</p>
			</aside>
			<main className="px-6 py-10 lg:flex lg:items-center lg:justify-center lg:px-12">
				<div className="mx-auto w-full max-w-[440px]">
					<h1 className="font-display text-[32px] font-bold">{title}</h1>
					<p className="mt-2 text-lg text-muted">
						{isRegister
							? "Create your FitPlanner account."
							: "Welcome back — pick up where you left off."}
					</p>
					<form noValidate onSubmit={submit} className="mt-6 space-y-4">
						{isRegister && (
							<TextField
								name="name"
								label="Full name"
								autoComplete="name"
								placeholder="Your name"
								required
								value={values.name}
								onChange={update}
								error={errors.name}
							/>
						)}
						<TextField
							name="email"
							label="Email"
							type="email"
							autoComplete="email"
							placeholder="you@example.com"
							required
							value={values.email}
							onChange={update}
							error={errors.email}
						/>
						<TextField
							name="password"
							label="Password"
							type="password"
							autoComplete={isRegister ? "new-password" : "current-password"}
							placeholder={
								isRegister ? "At least 8 characters" : "Your password"
							}
							minLength={8}
							required
							value={values.password}
							onChange={update}
							error={errors.password}
						/>
						{isRegister && (
							<>
								<TextField
									name="confirm"
									label="Confirm password"
									type="password"
									autoComplete="new-password"
									required
									value={values.confirm}
									onChange={update}
									error={errors.confirm}
								/>
								<Checkbox
									name="terms"
									label="I agree to the Terms and Privacy Policy"
									required
									checked={values.terms}
									onChange={update}
									error={errors.terms}
								/>
								<p className="text-sm text-muted">
									This demo stores passwords in plain text. Use a demo password.
								</p>
							</>
						)}
						{errors.credentials && (
							<p role="alert" className="text-sm text-error">
								{errors.credentials}
							</p>
						)}
						<Button
							type="submit"
							disabled={submitting}
							className="min-h-14 w-full font-display text-xl"
						>
							{submitting ? "Please wait…" : title}
						</Button>
					</form>
					<p className="mt-5 text-center text-muted">
						{isRegister
							? "Already have an account? "
							: "Don’t have an account? "}
						<Link
							to={isRegister ? "/login" : "/register"}
							className={linkStyle}
						>
							{isRegister ? "Sign In" : "Create One"}
						</Link>
					</p>
				</div>
			</main>
		</div>
	);
}
