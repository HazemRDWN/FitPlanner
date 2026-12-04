import { useEffect, useId, useRef } from "react";
import Button from "./Button";

export default function Modal({ open, onClose, title, children }) {
	const dialogRef = useRef(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!open) return;
		dialog.showModal();
		return () => dialog.close();
	}, [open]);

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg rounded-card border border-line bg-surface-1 p-5 text-fg backdrop:bg-black/70 sm:p-7"
		>
			{open && (
				<>
					<div className="mb-4 flex items-center justify-between gap-4">
						<h2 id={titleId} className="font-display text-2xl">
							{title}
						</h2>
						<Button variant="ghost" onClick={onClose} aria-label="Close dialog">
							×
						</Button>
					</div>
					{children}
				</>
			)}
		</dialog>
	);
}
