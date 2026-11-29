import Link from "next/link";

export function Brand({ light = false, compact = false, href = "/" }: { light?: boolean; compact?: boolean; href?: string }) {
  return <Link className={`brand${light ? " brand-light" : ""}${compact ? " brand-compact" : ""}`} href={href} aria-label={href === "/" ? "SprintPro home" : "SprintPro workspace"}><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>{!compact && <span className="brand-word">sprint<span>pro</span></span>}</Link>;
}
