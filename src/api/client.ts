const BASE_URL = "http://localhost:3000/api";

function getToken(): string | null {
	return localStorage.getItem("token");
}

async function request<T>(
	endpoint: string,
	options: RequestInit = {},
): Promise<T> {
	const token = getToken();

	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		...(options.headers as Record<string, string>),
	};

	if (token) {
		headers["Authorization"] = `Bearer ${token}`;
	}

	const response = await fetch(`${BASE_URL}${endpoint}`, {
		...options,
		headers,
	});

	if (!response.ok) {
		const error = await response.json();
		throw new Error(error.message || "Server error");
	}

	return response.json();
}

export const api = {
	get: <T>(endpoint: string) => request<T>(endpoint),

	post: <T>(endpoint: string, data: unknown) =>
		request<T>(endpoint, {
			method: "POST",
			body: JSON.stringify(data),
		}),

	patch: <T>(endpoint: string, data: unknown) =>
		request<T>(endpoint, {
			method: "PATCH",
			body: JSON.stringify(data),
		}),

	delete: <T>(endpoint: string) => request<T>(endpoint, { method: "DELETE" }),
};
