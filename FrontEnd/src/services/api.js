const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const ACCESS_TOKEN_KEY = "shortie_access";
const REFRESH_TOKEN_KEY = "shortie_refresh";

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function saveTokens({ access, refresh }) {
  if (access) {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
  }

  if (refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
}

export function notifyAuthChange() {
  window.dispatchEvent(new Event("shortie:auth-change"));
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);

  notifyAuthChange();
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  return contentType.includes("application/json")
    ? await response.json()
    : await response.text();
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();

  if (!refresh) {
    throw new Error("No refresh token available. Please login again.");
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/refresh/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh }),
  });

  const data = await parseResponse(response);

  if (!response.ok || !data.access) {
    clearTokens();
    throw new Error("Session expired. Please login again.");
  }

  saveTokens({ access: data.access });

  return data.access;
}

async function sendRequest(path, options, token) {
  const { method = "GET", body, headers = {}, auth = true } = options;

  const requestHeaders = { ...headers };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  return fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });
}

export async function apiRequest(path, options = {}) {
  const { auth = true } = options;

  let token = auth ? getAccessToken() : null;

  let response = await sendRequest(path, options, token);

  if (
    response.status === 401 &&
    auth &&
    !path.includes("/auth/login/") &&
    !path.includes("/auth/refresh/")
  ) {
    try {
      token = await refreshAccessToken();
      response = await sendRequest(path, options, token);
    } catch (error) {
      clearTokens();
      throw error;
    }
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    const error = new Error(
      typeof data === "object" && data !== null
        ? data.detail || data.message || "API request failed."
        : data || "API request failed.",
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export { API_BASE_URL };
