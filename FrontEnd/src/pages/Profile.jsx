import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckIcon, LogOutIcon, MoonIcon, SunIcon } from "../components/Icons";
import { useTheme } from "../context/ThemeContext";
import { formatNumber } from "../utils/links";
import { getProfile, updateProfile, logout } from "../services/auth";
import { getLinks } from "../services/links";

function formatMemberDate(dateValue) {
  if (!dateValue) return "Unknown";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function Profile() {
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProfileData() {
      setLoading(true);
      setError("");

      try {
        const [profileData, linksData] = await Promise.all([
          getProfile(),
          getLinks(),
        ]);

        if (!isMounted) return;

        setProfile(profileData);
        setName(
          [profileData.first_name, profileData.last_name]
            .filter(Boolean)
            .join(" "),
        );
        setEmail(profileData.email || "");

        const userLinks = Array.isArray(linksData)
          ? linksData
          : linksData.results || [];

        setLinks(userLinks);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Could not load profile.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProfileData();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalClicks = links.reduce(
    (sum, link) => sum + Number(link.clicks || 0),
    0,
  );

  const initials =
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    profile?.username?.slice(0, 2).toUpperCase() ||
    "U";

  async function handleSave(event) {
    event.preventDefault();

    const nameParts = name.trim().split(/\s+/).filter(Boolean);

    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const updatedProfile = await updateProfile({
        first_name: nameParts[0] || "",
        last_name: nameParts.slice(1).join(" "),
        email: email.trim(),
      });

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }));

      setName(
        [updatedProfile.first_name, updatedProfile.last_name]
          .filter(Boolean)
          .join(" "),
      );

      setEmail(updatedProfile.email || "");
      setSaved(true);
    } catch (err) {
      setError(err.message || "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p className="page-sub">Loading your account information...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Profile</h1>
            <p className="page-sub">Could not load your account information.</p>
          </div>
        </div>

        <section className="panel section-panel">
          <p>{error || "Please log in again."}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleLogout}
          >
            Go to login
          </button>
        </section>
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profile</h1>
          <p className="page-sub">
            Manage your account details and appearance.
          </p>
        </div>
      </div>

      {error && (
        <div className="panel section-panel">
          <p>{error}</p>
        </div>
      )}

      <div className="profile-grid">
        <section className="panel profile-card">
          <span className="profile-avatar">{initials}</span>

          <h2 className="profile-name">{name || profile.username}</h2>

          <p className="profile-email">{email || "No email set"}</p>

          <span className="plan-badge">@{profile.username}</span>

          <hr className="profile-divider" />

          <div className="profile-stats">
            <div className="profile-stat">
              <b>{formatNumber(links.length)}</b>
              <span>Links</span>
            </div>

            <div className="profile-stat">
              <b>{formatNumber(totalClicks)}</b>
              <span>Clicks</span>
            </div>
          </div>

          <p className="member-since">
            Member since {formatMemberDate(profile.date_joined)}
          </p>

          <button
            type="button"
            className="btn btn-secondary btn-block profile-signout"
            onClick={handleLogout}
          >
            <LogOutIcon size={16} />
            Log out
          </button>
        </section>

        <div className="profile-stack">
          <section className="panel section-panel">
            <h2>Account details</h2>
            <p className="panel-sub">
              Your account information is stored on the server.
            </p>

            <form onSubmit={handleSave}>
              <div className="settings-grid">
                <div className="field">
                  <label htmlFor="profile-name">Name</label>
                  <input
                    id="profile-name"
                    className="input"
                    type="text"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setSaved(false);
                    }}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="profile-email">Email</label>
                  <input
                    id="profile-email"
                    className="input"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setSaved(false);
                    }}
                  />
                </div>
              </div>

              <div className="settings-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>

                {saved && (
                  <span className="saved-note">
                    <CheckIcon size={14} />
                    Saved
                  </span>
                )}
              </div>
            </form>
          </section>

          <section className="panel section-panel">
            <h2>Appearance</h2>
            <p className="panel-sub">
              Choose the theme that feels best for you.
            </p>

            <div className="theme-options">
              <button
                type="button"
                className={`theme-option${theme === "light" ? " active" : ""}`}
                onClick={() => setTheme("light")}
                aria-pressed={theme === "light"}
              >
                <SunIcon size={18} />
                <span>Light</span>
                {theme === "light" && (
                  <CheckIcon size={16} className="theme-check" />
                )}
              </button>

              <button
                type="button"
                className={`theme-option${theme === "dark" ? " active" : ""}`}
                onClick={() => setTheme("dark")}
                aria-pressed={theme === "dark"}
              >
                <MoonIcon size={18} />
                <span>Dark</span>
                {theme === "dark" && (
                  <CheckIcon size={16} className="theme-check" />
                )}
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
