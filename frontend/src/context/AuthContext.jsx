import { createContext, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	// Phase 3 uses demo accounts stored in this browser, with no server authentication.
	const [accounts, setAccounts] = useLocalStorage("fitplanner:accounts", []);
	const [email, setEmail] = useLocalStorage("fitplanner:session", null);
	const account = accounts.find((entry) => entry.email === email);
	const user = account ? { name: account.name, email: account.email } : null;

	function login(email, password) {
		const normalizedEmail = email.trim().toLowerCase();
		const match = accounts.find(
			(entry) => entry.email === normalizedEmail && entry.password === password,
		);
		if (!match) return false;
		setEmail(match.email);
		return true;
	}

	function register({ name, email, password }) {
		const normalizedEmail = email.trim().toLowerCase();
		if (accounts.some((entry) => entry.email === normalizedEmail)) return false;
		setAccounts((previous) => [
			...previous,
			{ name: name.trim(), email: normalizedEmail, password },
		]);
		setEmail(normalizedEmail);
		return true;
	}

	function logout() {
		setEmail(null);
	}

	function updateUser(changes) {
		setAccounts((previous) =>
			previous.map((entry) =>
			entry.email === email ? { ...entry, ...changes } : entry
			)
		);
	}

	return (
		<AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
			{children}
		</AuthContext.Provider>
	);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
	return useContext(AuthContext);
}