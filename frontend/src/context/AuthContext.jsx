import { createContext, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage";
import { request } from "../services/api";

const AuthContext = createContext(null);

async function findUser(email) {
	const [account] = await request(`/users?email=${encodeURIComponent(email)}`);
	return account;
}

export function AuthProvider({ children }) {
	const [session, setSession] = useLocalStorage("fitplanner:session", null);
	// Older browser-only sessions contained just an email address.
	const user = session?.id != null ? session : null;

	function startSession({ id, name, email }) {
		setSession({ id, name, email });
	}

	async function login(email, password) {
		const account = await findUser(email.trim().toLowerCase());
		if (!account || account.password !== password) return false;
		startSession(account);
		return true;
	}

	async function register({ name, email, password }) {
		const normalizedEmail = email.trim().toLowerCase();
		if (await findUser(normalizedEmail)) return false;
		const account = await request("/users", {
			method: "POST",
			body: JSON.stringify({
				name: name.trim(),
				email: normalizedEmail,
				password,
			}),
		});
		startSession(account);
		return true;
	}

	function logout() {
		setSession(null);
	}

	function updateUser({ name }) {
		setSession((current) =>
			current?.id === user.id ? { ...current, name } : current,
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
