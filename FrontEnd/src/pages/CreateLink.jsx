import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  PlusIcon,
} from "../components/Icons";
import { createLink } from "../services/links";
import { copyText } from "../utils/links";

export default function CreateLink() {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const validate = () => {
    const nextErrors = {};
    const trimmedUrl = url.trim();
    const trimmedAlias = alias.trim();

    if (!trimmedUrl) {
      nextErrors.url = "Original URL is required.";
    } else {
      try {
        const parsed = new URL(trimmedUrl);

        if (!["http:", "https:"].includes(parsed.protocol)) {
          nextErrors.url = "Only http and https URLs are supported.";
        }
      } catch {
        nextErrors.url = "Enter a valid URL.";
      }
    }

    if (trimmedAlias && !/^[a-zA-Z0-9_-]{3,30}$/.test(trimmedAlias)) {
      nextErrors.alias = "Use 3–30 letters, numbers, hyphens or underscores.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    setLoading(true);

    try {
      const data = await createLink({
        original_url: url.trim(),
        custom_alias: alias.trim(),
      });

      setCreated({
        shortUrl: data.short_url,
        originalUrl: data.original_url,
      });

      setCopied(false);
      setUrl("");
      setAlias("");
    } catch (error) {
      console.error("Create link error:", error);

      const responseData = error.data;

      if (responseData && typeof responseData === "object") {
        setErrors({
          url: responseData.original_url?.[0],
          alias: responseData.custom_alias?.[0] || responseData.short_code?.[0],
          general: responseData.detail || error.message,
        });
      } else {
        setErrors({
          general: error.message || "Could not create link.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await copyText(created.shortUrl);
      setCopied(true);

      clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="narrow">
      <Link to="/links" className="back-link">
        <ArrowLeftIcon size={14} />
        Back to my links
      </Link>

      <section className="panel form-panel">
        {created ? (
          <div className="success-box">
            <span className="success-icon">
              <CheckIcon size={26} />
            </span>

            <h1>Short link created</h1>
            <p className="page-sub">Your new link is ready to share.</p>

            <div className="short-result">
              <code>{created.shortUrl}</code>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCopy}
              >
                {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <p className="original-result" title={created.originalUrl}>
              {created.originalUrl}
            </p>

            <div className="success-actions">
              <Link to="/links" className="btn btn-primary">
                View my links
              </Link>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setCreated(null)}
              >
                Create another
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1>Create a short link</h1>

            <p className="page-sub">
              Paste a long URL and get a short, shareable link in seconds.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="original-url">Original URL</label>

                <input
                  id="original-url"
                  className="input"
                  type="url"
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setErrors((prev) => ({
                      ...prev,
                      url: undefined,
                      general: undefined,
                    }));
                  }}
                  placeholder="https://example.com/a/very/long/link"
                />

                {errors.url && (
                  <span className="field-error">{errors.url}</span>
                )}
              </div>

              <div className="field">
                <div className="label-row">
                  <label htmlFor="custom-alias">Custom alias</label>
                  <span className="label-optional">Optional</span>
                </div>

                <div className="input-group">
                  <span className="input-prefix">shortie.link/</span>

                  <input
                    id="custom-alias"
                    type="text"
                    value={alias}
                    onChange={(event) => {
                      setAlias(event.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        alias: undefined,
                        general: undefined,
                      }));
                    }}
                    placeholder="my-link"
                  />
                </div>

                {errors.alias && (
                  <span className="field-error">{errors.alias}</span>
                )}
              </div>

              {errors.general && (
                <p className="field-error">{errors.general}</p>
              )}

              <p className="form-note">
                Leave the alias empty and we'll generate a random one for you.
              </p>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  <PlusIcon size={16} />
                  {loading ? "Creating..." : "Create link"}
                </button>

                <Link to="/links" className="btn btn-ghost">
                  Cancel
                </Link>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
