// Íconos de línea para los menús y las páginas de negocios y funciones.

export type IconName =
  | "scissors" | "comb" | "nail" | "face" | "lotus" | "lash"
  | "calendar-check" | "link" | "image" | "calendar" | "users" | "id-card"
  | "chat" | "refresh" | "chart" | "bell" | "check" | "tag" | "arrow";

const PATHS: Record<IconName, React.ReactNode> = {
  scissors: <><circle cx="6" cy="6.5" r="2.5" /><circle cx="6" cy="17.5" r="2.5" /><path d="M8 8.2 20 18M8 15.8 20 6" /></>,
  comb: <><path d="M3 9h18v3H3z" /><path d="M5 12v6M8 12v6M11 12v6M14 12v6M17 12v6" /></>,
  nail: <><path d="M8 21v-9a4 4 0 0 1 8 0v9" /><path d="M10 12.5a2 2 0 0 1 4 0V15h-4z" /><path d="M8 21h8" /></>,
  face: <><path d="M12 3c4 0 7 3.2 7 8s-3 10-7 10-7-5.2-7-10 3-8 7-8Z" /><path d="M9.5 10.5h.01M14.5 10.5h.01M10 15c1.2.8 2.8.8 4 0" /></>,
  lotus: <><path d="M12 19c-3-2-4.5-5-4.5-8.5C9.5 11 11 12.5 12 14c1-1.5 2.5-3 4.5-3.5 0 3.5-1.5 6.5-4.5 8.5Z" /><path d="M12 19c-4 0-8-2-9-6 2 0 3.6.6 4.8 1.6M12 19c4 0 8-2 9-6-2 0-3.6.6-4.8 1.6M12 14c-.9-2.6-.9-5.4 0-8 .9 2.6.9 5.4 0 8" /></>,
  lash: <><path d="M3 12c2.5 3 5.5 4.5 9 4.5s6.5-1.5 9-4.5" /><path d="M5 14.2 3.5 16.5M8.5 16 7.6 18.7M12 16.5V19.3M15.5 16l.9 2.7M19 14.2l1.5 2.3" /></>,
  "calendar-check": <><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19.5c.7-3.2 3-5 6-5s5.3 1.8 6 5" /><path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.8c1.7.6 3 2.2 3.5 4.7" /></>,
  "id-card": <><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="11" r="2.2" /><path d="M5.8 16c.5-1.5 1.7-2.3 3.2-2.3s2.7.8 3.2 2.3M15 10h3M15 13.5h3" /></>,
  chat: <><path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8Z" /><path d="M9 11.5h.01M12 11.5h.01M15 11.5h.01" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 20v-4h-4" /></>,
  chart: <path d="M3 3v18h18M7 15l4-5 3 3 6-7" />,
  bell: <path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9M10 20.5h4" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  tag: <><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8" r="1.4" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export function MarketingIcon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
