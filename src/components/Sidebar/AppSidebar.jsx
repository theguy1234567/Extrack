import Link from "next/link";
import { Home, Wallet, ChartColumn, PiggyBank, Settings } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    href: "/profile/dashboard",
    icon: Home,
  },
  {
    title: "Expenses",
    href: "/profile/expensepage",
    icon: Wallet,
  },
  {
    title: "Analytics",
    href: "/profile/analyticspage",
    icon: ChartColumn,
  },
  {
    title: "Budgets",
    href: "/profile/budgets",
    icon: PiggyBank,
  },
  {
    title: "Settings",
    href: "/profile/settings",
    icon: Settings,
  },
  {
    title: "Income",
    href: "/profile/incomepage",
    icon: Settings,
  },
  {
    title: "subcriptions",
    href: "/profile/subscriptions",
    icon: Settings,
  },
];

export function AppSidebar() {
  return (
    <Sidebar variant="floating">
      <SidebarHeader />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>

          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <Link href={item.href}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  );
}
