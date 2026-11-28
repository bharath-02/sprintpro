import Link from "next/link";
import { Brand } from "@/components/brand";
import { Icon } from "@/components/ui/icon";

export function SiteFooter() {
  return <footer className="site-footer"><div className="site-container"><div className="footer-main"><div className="footer-brand-block"><Brand /><p>Clarity for the work.<br />Momentum for the team.</p></div><div className="footer-links"><div><span className="footer-label">EXPLORE</span><Link href="/#features">Platform</Link><Link href="/#how-it-works">How it works</Link></div><div><span className="footer-label">YOUR WORKSPACE</span><Link href="/login">Sign in</Link><Link href="/signup">Get started</Link></div><div className="footer-note"><span className="footer-label">MADE FOR THE NEXT THING</span><span>Built around the way<br />product teams work.</span><Icon name="arrow-up-right" /></div></div></div><div className="footer-bottom"><span>© SprintPro</span><span>Thoughtful work. Better outcomes.</span></div></div></footer>;
}
