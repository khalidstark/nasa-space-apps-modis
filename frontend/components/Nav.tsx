import Link from "next/link";
import Brand from "./Brand";

export default function Nav({ current }: { current?: "explore" | "method" }) {
  return (
    <nav className="nav wrap" aria-label="Main">
      <Brand />
      <div className="nav-links">
        <Link href="/method" aria-current={current === "method" ? "page" : undefined}>Method</Link>
        <Link className="btn btn-fire" href="/explore" aria-current={current === "explore" ? "page" : undefined}>
          Open the calendar
        </Link>
      </div>
    </nav>
  );
}
