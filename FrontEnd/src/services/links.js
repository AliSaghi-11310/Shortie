import { apiRequest } from "./api";

function getLinks(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiRequest(`/api/links/${query ? `?${query}` : ""}`);
}

function createLink({ original_url, custom_alias = "" }) {
  return apiRequest("/api/links/", {
    method: "POST",
    body: {
      original_url,
      custom_alias,
    },
  });
}

function getLink(id) {
  return apiRequest(`/api/links/${id}/`);
}

function updateLink(id, changes) {
  return apiRequest(`/api/links/${id}/`, {
    method: "PATCH",
    body: changes,
  });
}

function deleteLink(id) {
  return apiRequest(`/api/links/${id}/`, {
    method: "DELETE",
  });
}

export { getLinks, createLink, getLink, updateLink, deleteLink };
