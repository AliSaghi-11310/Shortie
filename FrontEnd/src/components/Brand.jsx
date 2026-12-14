import { Link } from "react-router-dom";
import { LinkIcon } from "./Icons";

export default function Brand({ to = "/dashboard", className = "" }) {
  return (
    <Link to={to} className={`brand ${className}`.trim()}>
      <span className="brand-mark">
        <LinkIcon size={18} />
      </span>
      <span className="brand-word">
        shortie<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
