import type { SVGProps } from "react";

type IconName = "arrow-right" | "arrow-up-right" | "layers" | "gauge" | "users" | "chart" | "spark" | "sun" | "moon" | "eye" | "eye-off" | "check" | "lock" | "mail" | "building" | "user" | "calendar" | "chevron-down" | "plus" | "search" | "bell" | "command" | "flag" | "dots" | "clock" | "activity" | "target";

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  const shared = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  let content;
  switch (name) {
    case "arrow-right": content = <><path d="M4 12h16" /><path d="m13 5 7 7-7 7" /></>; break;
    case "arrow-up-right": content = <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>; break;
    case "layers": content = <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>; break;
    case "gauge": content = <><path d="M12 14 16 9" /><path d="M20.2 16a9 9 0 1 0-16.4 0" /><path d="M4 19h16" /><circle cx="12" cy="14" r="1" /></>; break;
    case "users": content = <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>; break;
    case "chart": content = <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>; break;
    case "spark": content = <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" /></>; break;
    case "sun": content = <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>; break;
    case "moon": content = <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />; break;
    case "eye": content = <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>; break;
    case "eye-off": content = <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15.4 15.4 0 0 1-3.2 4.1M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 0 0 4-.8" /></>; break;
    case "check": content = <path d="m5 12 4 4L19 6" />; break;
    case "lock": content = <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>; break;
    case "mail": content = <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>; break;
    case "building": content = <><path d="M3 21h18M5 21V5l7-3 7 3v16M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" /></>; break;
    case "user": content = <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>; break;
    case "calendar": content = <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>; break;
    case "chevron-down": content = <path d="m6 9 6 6 6-6" />; break;
    case "plus": content = <><path d="M12 5v14M5 12h14" /></>; break;
    case "search": content = <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>; break;
    case "bell": content = <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>; break;
    case "command": content = <><path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7Z" /></>; break;
    case "flag": content = <><path d="M4 22V4" /><path d="M4 4c6-4 10 4 16 0v12c-6 4-10-4-16 0" /></>; break;
    case "dots": content = <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>; break;
    case "clock": content = <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>; break;
    case "activity": content = <><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></>; break;
    case "target": content = <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>; break;
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" {...shared} {...props}>{content}</svg>;
}
