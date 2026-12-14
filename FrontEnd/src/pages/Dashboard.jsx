import { Link } from "react-router-dom";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  LinkIcon,
  MousePointerIcon,
  PlusIcon,
  TrendingUpIcon,
} from "../components/Icons";
import StatCard from "../components/StatCard";
import { useLinks } from "../context/LinksContext";
import { formatNumber, getHostname, stripProtocol } from "../utils/links";

export default function Dashboard() {
  const { links } = useLinks();

  const totalLinks = links.length;
  const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);
  const averageClicks = totalLinks ? Math.round(totalClicks / totalLinks) : 0;

  const now = new Date();
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const linksThisMonth = links.filter((link) => link.createdAt.startsWith(monthPrefix)).length;

  const recentLinks = [...links]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const topLinks = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 4);
  const maxClicks = topLinks[0]?.clicks || 1;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Welcome back, Ali</h1>
          <p className="page-sub">Here's how your links are performing this month.</p>
        </div>
        <Link to="/create" className="btn btn-primary">
          <PlusIcon size={16} />
          Create link
        </Link>
      </div>

      <section className="stats-grid">
        <StatCard
          label="Total links"
          value={formatNumber(totalLinks)}
          icon={<LinkIcon size={18} />}
          hint={`${linksThisMonth} created this month`}
        />
        <StatCard
          label="Total clicks"
          value={formatNumber(totalClicks)}
          icon={<MousePointerIcon size={18} />}
          hint="Across all your links"
        />
        <StatCard
          label="Avg. clicks per link"
          value={formatNumber(averageClicks)}
          icon={<TrendingUpIcon size={18} />}
          hint="All-time average"
        />
        <StatCard
          label="Links this month"
          value={formatNumber(linksThisMonth)}
          icon={<CalendarIcon size={18} />}
          hint="New links added"
        />
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Recent links</h2>
            <Link to="/links" className="panel-link">
              View all
              <ArrowUpRightIcon size={14} />
            </Link>
          </div>

          {recentLinks.length ? (
            <ul className="recent-list">
              {recentLinks.map((link) => (
                <li key={link.id} className="recent-item">
                  <span className="favicon">{getHostname(link.originalUrl).charAt(0)}</span>
                  <div className="recent-main">
                    <span className="recent-url" title={link.originalUrl}>
                      {stripProtocol(link.originalUrl)}
                    </span>
                    <span className="recent-short">{link.shortUrl}</span>
                  </div>
                  <div className="recent-meta">
                    <b>{formatNumber(link.clicks)}</b>
                    <small>clicks</small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="list-empty">No links yet. Create your first short link.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Most clicked</h2>
            <span className="panel-meta">All time</span>
          </div>

          {topLinks.length ? (
            <ul className="rank-list">
              {topLinks.map((link, index) => (
                <li key={link.id} className="rank-item">
                  <span className="rank">{String(index + 1).padStart(2, "0")}</span>
                  <div className="rank-main">
                    <div className="rank-top">
                      <span className="rank-short">{link.shortUrl}</span>
                      <span className="rank-clicks">{formatNumber(link.clicks)}</span>
                    </div>
                    <div className="progress">
                      <span
                        style={{
                          width: `${Math.max((link.clicks / maxClicks) * 100, 2)}%`,
                        }}
                      />
                    </div>
                    <span className="rank-url">{stripProtocol(link.originalUrl)}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="list-empty">Nothing here yet.</p>
          )}
        </section>
      </div>
    </>
  );
}
