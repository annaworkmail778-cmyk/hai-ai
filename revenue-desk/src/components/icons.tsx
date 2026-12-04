/* Stroke icon set (24×24, 1.75 stroke). Adapted from business-os/src/components/icons.tsx; extra icons added for Revenue Desk. */
import type { SVGProps } from "react";

const P = {
  home: "M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  calendar: "M4 6.5h16v14H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5",
  users: "M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  tasks: "M9 11l2.5 2.5L16 9M4.5 4.5h15v15h-15z",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.5 20.5 16 16",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chevron: "M9 6l6 6-6 6",
  chevronDown: "M6 9l6 6 6-6",
  chevronLeft: "M15 6l-6 6 6 6",
  phone: "M7 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3A2 2 0 0 1 18.5 19 15.5 15.5 0 0 1 5 5.5a2 2 0 0 1 2-2z",
  mail: "M3.5 6h17v12h-17zM3.5 6.5l8.5 7 8.5-7",
  message: "M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.5z",
  send: "M21 3 10.5 13.5M21 3l-6.5 18-4-7.5-7.5-4z",
  pin: "M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  refresh: "M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4",
  smartphone: "M7.5 2.5h9v19h-9zM11 18.5h2",
  alert: "M12 3.5 21.5 20h-19zM12 10v4M12 17h.01",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 8h.01",
  logIn: "M14 4h5v16h-5M10 8l4 4-4 4M14 12H3",
  logOut: "M10 4H5v16h5M14 8l4 4-4 4M18 12H8",
  external: "M14 4h6v6M20 4l-9 9M18 13.5V20H4V6h6.5",
  filter: "M3.5 5h17l-6.5 7.5V19l-4 1.5v-8z",
  menu: "M4 6h16M4 12h16M4 18h16",
  bolt: "M13 2.5 4.5 13.5H12l-1 8L19.5 10.5H12z",
  copy: "M8 8h12v12H8zM4 16V4h12",
  pencil: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4",
  building: "M4 21V5l8-2v18M12 8h8v13M2.5 21h19M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2",
  megaphone: "M3.5 10v4l3 .5L8 20h2.5l-1-5L19 18V6L6.5 9.5zM19 9.5a2.5 2.5 0 0 1 0 5",
  file: "M6 2.5h8.5l4.5 4.5V21.5H6zM14 2.5V7.5h5M9 12h6M9 16h6",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5a7.5 7.5 0 0 0-2.6 1.5l-2.4-1-2 3.5 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.5z",
  gauge: "M12 21a9 9 0 1 1 9-9M12 12l4.5-4.5M21 12h-2.5",
  trendUp: "M3 17l6-6 4 4 8-8M15 7h6v6",
  trendDown: "M3 7l6 6 4-4 8 8M15 17h6v-6",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  printer: "M6.5 9V3.5h11V9M6.5 17.5H4V9h16v8.5h-2.5M6.5 14h11v7h-11z",
  inbox: "M3 13.5 5.5 5h13l2.5 8.5V19H3zM3 13.5h5l1 2.5h6l1-2.5h5",
  sort: "M8 4v16M4.5 7.5 8 4l3.5 3.5M16 20V4M12.5 16.5 16 20l3.5-3.5",
  dot: "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
} satisfies Record<string, string>;

export type IconName = keyof typeof P;

export function Icon({ name, size = 18, className, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className} {...rest}>
      <path d={P[name]} />
    </svg>
  );
}
