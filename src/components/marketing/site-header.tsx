import Link from "next/link";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return <header className="site-header"><div className="site-container header-inner"><Brand /><nav className="main-nav" aria-label="Main navigation"><a href="#features">Platform</a><a href="#how-it-works">How it works</a></nav><div className="header-actions"><ThemeToggle /><Link className="header-login" href="/login">Sign in</Link><Link className="button button-primary button-small" href="/signup">Get started <span aria-hidden="true">↗</span></Link></div></div></header>;
}
