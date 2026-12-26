import Link from "next/link";
import { Wave } from "../client/icons";
export function SiteNav({ demo = false }: { demo?: boolean }) {
  return (
    <nav className="siteNav" aria-label="Main">
      <Link className="brand" href="/">
        <Wave />
        Awaaz Relay
      </Link>
      <Link className="howLink" href="/#how">
        How it works
      </Link>
      <Link href="/demo" aria-current={demo ? "page" : undefined}>
        Demo
      </Link>
      <Link className="cta" href="/app">
        Open app <span aria-hidden="true">↗</span>
      </Link>
    </nav>
  );
}
