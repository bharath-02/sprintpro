import Link from "next/link";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { Icon } from "@/components/ui/icon";

const features = [
  {
    number: "01",
    icon: "layers" as const,
    title: "Every product, in sync",
    description:
      "Give each product its own backlog and roadmap, while keeping the whole portfolio in view.",
    tone: "mint",
  },
  {
    number: "02",
    icon: "gauge" as const,
    title: "Sprints with a clear finish line",
    description:
      "Plan focused two-week cycles, balance capacity, and see what is on track before the review.",
    tone: "blue",
  },
  {
    number: "03",
    icon: "users" as const,
    title: "A team that moves together",
    description:
      "Make ownership visible. Keep decisions, blockers, and progress close to the work.",
    tone: "peach",
  },
  {
    number: "04",
    icon: "chart" as const,
    title: "Progress you can explain",
    description:
      "Turn sprint outcomes into a practical view of delivery and product performance over time.",
    tone: "violet",
  },
];

const steps = [
  ["01", "Bring your products together", "Set up a shared home for every product, team, and priority."],
  ["02", "Plan a sprint with purpose", "Shape the backlog into a focused, achievable two-week plan."],
  ["03", "Learn, then keep improving", "Follow delivery as it happens and use each review to make the next cycle better."],
];

export default function Home() {
  return (
    <main>
      <SiteHeader />
      <section className="hero-section">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" />
        <div className="site-container hero-content">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> The workspace for ambitious product teams</div>
            <h1>Make every sprint <span>move you forward.</span></h1>
            <p className="hero-lede">Bring products, people, and priorities into one clear rhythm. SprintPro gives your team the focus to ship meaningful work, two weeks at a time.</p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" href="/signup">Get started <Icon name="arrow-right" /></Link>
              <Link className="button button-quiet button-large" href="/login">Sign in <Icon name="arrow-up-right" /></Link>
            </div>
            <div className="hero-proof"><div className="avatar-stack" aria-hidden="true"><span>AM</span><span>JR</span><span>SK</span><span>+</span></div><span>Built for teams that build what&apos;s next</span></div>
          </div>
          <div className="hero-visual"><DashboardPreview /></div>
          <div className="hero-footnote"><span className="footnote-line" />Clarity for the work. Momentum for the team.</div>
        </div>
      </section>

      <section className="signal-strip" aria-label="SprintPro product principles">
        <div className="site-container signal-inner">
          <span>ONE CONNECTED WORKSPACE</span><i />
          <span>PRODUCT-FIRST SCRUM</span><i />
          <span>BUILT AROUND YOUR TEAM</span><i />
          <span>PROGRESS WITH PURPOSE</span>
        </div>
      </section>

      <section className="section features-section" id="features">
        <div className="site-container">
          <div className="section-heading section-heading-split">
            <div><div className="eyebrow"><span className="eyebrow-index">01</span> Less juggling. More momentum.</div><h2>Everything connected<br />to the <span>work that matters.</span></h2></div>
            <p>When your tools share the same picture, your team spends less time chasing updates and more time moving good ideas forward.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className={`feature-card feature-${feature.tone}`} key={feature.number}>
                <div className="feature-top"><span className="feature-icon"><Icon name={feature.icon} /></span><span className="feature-number">{feature.number}</span></div>
                <h3>{feature.title}</h3><p>{feature.description}</p>
                <div className="feature-rule" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section rhythm-section" id="how-it-works">
        <div className="rhythm-orbit orbit-a" aria-hidden="true" /><div className="rhythm-orbit orbit-b" aria-hidden="true" />
        <div className="site-container rhythm-layout">
          <div className="rhythm-intro"><div className="eyebrow eyebrow-light"><span className="eyebrow-index">02</span> A better team rhythm</div><h2>From big ideas<br />to <span>better every day.</span></h2><p>A simple operating rhythm makes ambitious work feel achievable. SprintPro keeps the next step visible without losing sight of the bigger picture.</p><Link className="text-link text-link-light" href="/signup">Find your team&apos;s flow <Icon name="arrow-right" /></Link></div>
          <div className="steps-list">
            {steps.map(([number, title, description]) => <article className="step-row" key={number}><span className="step-number">{number}</span><div><h3>{title}</h3><p>{description}</p></div><Icon name="arrow-up-right" /></article>)}
            <div className="steps-track" aria-hidden="true"><span /></div>
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="site-container closing-card"><div className="closing-spark" aria-hidden="true"><Icon name="spark" /></div><div><div className="eyebrow"><span className="eyebrow-index">YOUR NEXT SPRINT STARTS HERE</span></div><h2>Make room for your team&apos;s best work.</h2><p>Give every product a clearer path from priority to progress.</p></div><Link className="button button-primary button-large" href="/signup">Get started <Icon name="arrow-right" /></Link></div>
      </section>
      <SiteFooter />
    </main>
  );
}
