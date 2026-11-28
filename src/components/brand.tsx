import Link from "next/link";

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return <Link className={`brand${light ? " brand-light" : ""}${compact ? " brand-compact" : ""}`} href="/" aria-label="SprintPro home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>{!compact && <span className="brand-word">sprint<span>pro</span></span>}</Link>;
}
