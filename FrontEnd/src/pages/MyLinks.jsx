import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  LinkIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../components/Icons";
import { getLinks, deleteLink } from "../services/links";
import {
  copyText,
  formatNumber,
  getHostname,
  stripProtocol,
} from "../utils/links";

function safeFormatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function MyLinks() {
  const [links, setLinks] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [copiedId, setCopiedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function loadLinks() {
    try {
      setLoading(true);
      setError("");

      const data = await getLinks();

      const results = Array.isArray(data) ? data : data.results || [];

      setLinks(
        results.map((item) => ({
          id: item.id,
          originalUrl: item.original_url || "",
          shortUrl: item.short_url || item.short_code || "",
          clicks: item.clicks || 0,
          createdAt: item.created_at || null,
        })),
      );
    } catch (err) {
      setError(err.message || "Could not load links.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
  }, []);

  const visibleLinks = links
    .filter((link) => {
      const term = query.trim().toLowerCase();

      if (!term) return true;

      return (
        link.originalUrl.toLowerCase().includes(term) ||
        String(link.shortUrl).toLowerCase().includes(term)
      );
    })
    .filter((link) => {
      if (filter === "popular") return link.clicks >= 50;
      if (filter === "unused") return link.clicks === 0;
      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime() || 0;
      const dateB = new Date(b.createdAt || 0).getTime() || 0;
      return dateB - dateA;
    });

  async function handleCopy(link) {
    try {
      const url = /^https?:\/\//i.test(link.shortUrl)
        ? link.shortUrl
        : `http://127.0.0.1:8000/${link.shortUrl}/`;

      await copyText(url);
      setCopiedId(link.id);

      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setError("Could not copy the link.");
    }
  }

  async function handleDelete(link) {
    if (!window.confirm(`Delete ${link.shortUrl}?`)) return;

    try {
      setDeletingId(link.id);
      await deleteLink(link.id);

      setLinks((previous) => previous.filter((item) => item.id !== link.id));
    } catch (err) {
      setError(err.message || "Could not delete link.");
    } finally {
      setDeletingId(null);
    }
  }

  function clearFilters() {
    setQuery("");
    setFilter("all");
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="title-row">
            <h1>My Links</h1>
            <span className="count-chip">{links.length} total</span>
          </div>

          <p className="page-sub">
            Search, copy and manage every link you've shortened.
          </p>
        </div>

        <Link to="/create" className="btn btn-primary">
          <PlusIcon size={16} />
          Create link
        </Link>
      </div>

      <div className="toolbar">
        <div className="toolbar-filters">
          <div className="search-field">
            <SearchIcon size={16} />
            <input
              className="input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search links..."
              aria-label="Search links"
            />
          </div>

          <div className="select-field">
            <select
              className="input"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter links"
            >
              <option value="all">All links</option>
              <option value="popular">Popular (50+ clicks)</option>
              <option value="unused">No clicks yet</option>
            </select>
            <ChevronDownIcon size={16} />
          </div>
        </div>

        <span className="results-count">
          {visibleLinks.length} of {links.length} links
        </span>
      </div>

      <section className="panel">
        {loading ? (
          <div className="empty">
            <h3>Loading links...</h3>
          </div>
        ) : error ? (
          <div className="empty">
            <span className="empty-icon">
              <LinkIcon size={20} />
            </span>
            <h3>Could not load links</h3>
            <p>{error}</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadLinks}
            >
              Try again
            </button>
          </div>
        ) : visibleLinks.length ? (
          <div className="table-wrap">
            <table className="links-table">
              <thead>
                <tr>
                  <th scope="col">Original URL</th>
                  <th scope="col">Short URL</th>
                  <th scope="col">Clicks</th>
                  <th scope="col">Created</th>
                  <th scope="col" className="actions-head">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleLinks.map((link) => (
                  <tr key={link.id}>
                    <td>
                      <div className="url-cell">
                        <span className="favicon">
                          {getHostname(link.originalUrl).charAt(0)}
                        </span>

                        <div className="url-cell-text">
                          <span
                            className="url-original"
                            title={link.originalUrl}
                          >
                            {stripProtocol(link.originalUrl)}
                          </span>

                          <span className="url-host">
                            {getHostname(link.originalUrl)}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="short-url">{link.shortUrl}</span>
                    </td>

                    <td>
                      <span className="clicks-value">
                        {formatNumber(link.clicks)}
                      </span>
                    </td>

                    <td className="date-cell">
                      {safeFormatDate(link.createdAt)}
                    </td>

                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className={`icon-btn-sm${
                            copiedId === link.id ? " copied" : ""
                          }`}
                          onClick={() => handleCopy(link)}
                          title="Copy short URL"
                          aria-label={`Copy ${link.shortUrl}`}
                        >
                          {copiedId === link.id ? (
                            <CheckIcon size={16} />
                          ) : (
                            <CopyIcon size={16} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="icon-btn-sm danger"
                          onClick={() => handleDelete(link)}
                          disabled={deletingId === link.id}
                          title="Delete link"
                          aria-label={`Delete ${link.shortUrl}`}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <span className="empty-icon">
              <LinkIcon size={20} />
            </span>

            <h3>No links found</h3>

            <p>
              {links.length
                ? "Try a different search term or filter."
                : "Create your first short link to get started."}
            </p>

            {links.length > 0 ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            ) : (
              <Link to="/create" className="btn btn-primary btn-sm">
                Create a link
              </Link>
            )}
          </div>
        )}
      </section>
    </>
  );
}
