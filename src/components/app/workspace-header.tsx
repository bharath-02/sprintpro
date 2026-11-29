import Link from "next/link";

import { logoutAction } from "@/app/actions/auth";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

export function WorkspaceHeader({ companyName, fullName }: { companyName: string; fullName: string }) {
  return (
    <header className="workspace-topbar">
      <div className="site-container workspace-topbar-inner">
        <div className="workspace-brand-group">
          <Brand href="/app" />
          <span className="workspace-divider" aria-hidden="true" />
          <span className="workspace-company-name">{companyName}</span>
        </div>
        <nav className="workspace-nav" aria-label="Workspace">
          <Link className="workspace-nav-current" href="/app">Products</Link>
          <ThemeToggle subtle />
          <span className="workspace-user" aria-label={`Signed in as ${fullName}`}>
            <span className="workspace-avatar" aria-hidden="true">{fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>
            <span className="workspace-user-name">{fullName}</span>
          </span>
          <form action={logoutAction}><button className="button button-small button-quiet" type="submit">Sign out</button></form>
        </nav>
      </div>
    </header>
  );
}
