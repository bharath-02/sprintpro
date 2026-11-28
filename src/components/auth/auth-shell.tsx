import Link from "next/link";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Icon } from "@/components/ui/icon";

export function AuthShell({ children, mode }: { children: React.ReactNode; mode: "login" | "signup" | "forgot" }) {
  return <main className={`auth-page auth-${mode}`}><section className="auth-panel"><div className="auth-header"><Brand /><ThemeToggle subtle /></div><div className="auth-content">{children}</div><div className="auth-footer"><span>© SprintPro</span><Link href="/">Back to home <Icon name="arrow-up-right" /></Link></div></section><aside className="auth-aside"><div className="auth-aside-orb auth-orb-one" /><div className="auth-aside-orb auth-orb-two" /><div className="auth-aside-content"><span className="auth-aside-kicker"><i /> A clearer way to build</span><blockquote>“Good work happens when the whole team can see what matters next.”</blockquote><div className="auth-aside-bottom"><div className="auth-aside-mark"><Icon name="spark" /></div><span><b>One team. One rhythm.</b><small>Make each sprint count.</small></span><div className="auth-aside-count"><span>01</span> / 03</div></div></div><div className="auth-vertical-word" aria-hidden="true">SPRINTPRO · PRODUCT TEAMS · SPRINTPRO ·</div></aside></main>;
}
