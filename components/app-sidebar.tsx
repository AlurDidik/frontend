"use client"

import * as React from "react"
import Link from "next/link"
import {
  IconBook,
  IconCalendar,
  IconChartBar,
  IconDashboard,
  IconFileDescription,
  IconHelp,
  IconListDetails,
  IconSettings,
  IconShield,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { authApi, type MenuItem } from "@/lib/auth-api"
import { getSession } from "@/lib/session"

function resolveMenuIcon(iconName: string) {
  switch (iconName) {
    case "layout-dashboard":
      return IconDashboard
    case "shield":
      return IconShield
    case "calendar":
    case "calendar-check":
      return IconCalendar
    case "user-plus":
      return IconUserPlus
    case "users":
    case "graduation-cap":
      return IconUsers
    case "book-open":
      return IconBook
    case "bar-chart":
      return IconChartBar
    case "file-text":
      return IconFileDescription
    case "user-cog":
      return IconSettings
    default:
      return IconListDetails
  }
}

const fallbackNavMain = [
  { title: "Dashboard", url: "/dashboard", icon: IconDashboard },
  { title: "Kelola Role & IAM", url: "/admin/roles", icon: IconShield },
  { title: "Pengaturan Akun", url: "/akun", icon: IconSettings },
]

const navSecondary = [{ title: "Bantuan", url: "/", icon: IconHelp }]

type SidebarUser = { name: string; email: string; avatar: string }

function getInitialUser(): SidebarUser {
  const base = { name: "Pengguna AlurDidik", email: "Memuat profil...", avatar: "/next.svg" }
  if (typeof window === "undefined") return base
  const session = getSession()
  if (!session) return { ...base, email: "Belum masuk" }
  return {
    ...base,
    name: session.fullName || session.username || base.name,
    email: session.username || base.email,
  }
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [menus, setMenus] = React.useState<MenuItem[] | null>(null)
  const [user, setUser] = React.useState<SidebarUser>(getInitialUser)

  React.useEffect(() => {
    const session = getSession()
    if (!session) return

    let active = true
    authApi
      .menus()
      .then((res) => {
        if (active && res.menus.length > 0) setMenus(res.menus)
      })
      .catch(() => {
        // Keep fallback nav items
      })

    authApi
      .me()
      .then((me) => {
        if (active) {
          setUser({
            name: me.full_name || me.username,
            email: me.email || me.username,
            avatar: "/next.svg",
          })
        }
      })
      .catch(() => {
        // Keep session-derived user info
      })

    return () => {
      active = false
    }
  }, [])

  const navMain = menus
    ? menus.map((m) => ({
        title: m.label,
        url: m.path,
        icon: resolveMenuIcon(m.icon),
      }))
    : fallbackNavMain

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:p-1.5!">
              <Link href="/dashboard">
                <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-[10px] font-semibold text-primary-foreground">
                  AD
                </span>
                <span className="text-base font-semibold">AlurDidik</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
