export interface NavItem {
  label: string;
  href: string;
  nested?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/" },
  { label: "Inbox", href: "/inbox" },
  { label: "Today's queue", href: "/queue" },
  { label: "Leads", href: "/leads" },
  { label: "Unassigned", href: "/leads/unassigned", nested: true },
];

export const NAV_SECONDARY: NavItem[] = [
  { label: "Clients", href: "/clients" },
  { label: "Templates & AI", href: "/templates" },
  { label: "Automation rules", href: "/rules" },
  { label: "Email & WhatsApp", href: "/connections" },
  { label: "Notifications", href: "/notifications" },
];
