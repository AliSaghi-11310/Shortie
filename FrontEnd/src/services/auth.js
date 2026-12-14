import {
  apiRequest,
  clearTokens,
  saveTokens,
  getRefreshToken,
  notifyAuthChange,
} from "./api";
export async function register({
  username,
  email,
  first_name,
  last_name,
  password,
}) {
  return apiRequest("/api/auth/register/", {
    method: "POST",
    auth: false,
    body: { username, email, first_name, last_name, password },
  });
}

export async function login({ username, password }) {
  const data = await apiRequest("/api/auth/login/", {
    method: "POST",
    auth: false,
    body: { username, password },
  });

  saveTokens({
    access: data.access,
    refresh: data.refresh,
  });

  // Notify LinksContext that the account has changed
  notifyAuthChange();

  return data;
}

export async function refreshAccessToken() {
  const refresh = getRefreshToken();

  if (!refresh) {
    throw new Error("No refresh token is available.");
  }

  const data = await apiRequest("/api/auth/refresh/", {
    method: "POST",
    auth: false,
    body: { refresh },
  });

  saveTokens({ access: data.access });
  return data;
}

export async function getProfile() {
  return apiRequest("/api/auth/profile/");
}

export async function updateProfile(profileData) {
  return apiRequest("/api/auth/profile/", {
    method: "PATCH",
    body: profileData,
  });
}

export function logout() {
  clearTokens();
}
