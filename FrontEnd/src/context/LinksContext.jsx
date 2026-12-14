import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import {
  getLinks,
  createLink as createLinkAPI,
  deleteLink as deleteLinkAPI,
} from "../services/links";

import { getAccessToken } from "../services/api";

const LinksContext = createContext(null);

function normalizeLink(item) {
  return {
    id: item.id,
    originalUrl: item.original_url,
    alias: item.short_code,
    shortUrl: item.short_url || `http://127.0.0.1:8000/${item.short_code}/`,
    clicks: Number(item.clicks || 0),
    createdAt: item.created_at ? item.created_at.slice(0, 10) : "",
  };
}

export function LinksProvider({ children }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  const reloadLinks = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (!getAccessToken()) {
      setLinks([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getLinks();

      const results = Array.isArray(response)
        ? response
        : response.results || [];

      if (currentRequest === requestId.current) {
        setLinks(results.map(normalizeLink));
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setLinks([]);
        setError(err.message || "Could not load links.");
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  // Initial loading and account changes
  useEffect(() => {
    reloadLinks();

    const handleAuthChange = () => {
      // Invalidate requests from the previous account
      requestId.current += 1;

      // Clear previous account data immediately
      setLinks([]);
      setError("");

      if (getAccessToken()) {
        reloadLinks();
      } else {
        setLoading(false);
      }
    };

    window.addEventListener("shortie:auth-change", handleAuthChange);

    return () => {
      requestId.current += 1;

      window.removeEventListener("shortie:auth-change", handleAuthChange);
    };
  }, [reloadLinks]);

  // Refresh links periodically to update click counts
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (getAccessToken() && document.visibilityState === "visible") {
        reloadLinks();
      }
    }, 15000);

    const handleFocus = () => {
      if (getAccessToken()) {
        reloadLinks();
      }
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [reloadLinks]);

  const addLink = async ({ originalUrl, alias }) => {
    const data = await createLinkAPI({
      original_url: originalUrl.trim(),
      custom_alias: alias.trim(),
    });

    const newLink = normalizeLink(data);

    setLinks((previous) => [
      newLink,
      ...previous.filter((link) => link.id !== newLink.id),
    ]);

    return newLink;
  };

  const deleteLink = async (id) => {
    await deleteLinkAPI(id);

    setLinks((previous) => previous.filter((link) => link.id !== id));
  };

  const isAliasTaken = (alias) =>
    links.some(
      (link) => link.alias?.toLowerCase() === alias.trim().toLowerCase(),
    );

  return (
    <LinksContext.Provider
      value={{
        links,
        loading,
        error,
        reloadLinks,
        addLink,
        deleteLink,
        isAliasTaken,
      }}
    >
      {children}
    </LinksContext.Provider>
  );
}

export function useLinks() {
  const context = useContext(LinksContext);

  if (!context) {
    throw new Error("useLinks must be used within LinksProvider");
  }

  return context;
}
