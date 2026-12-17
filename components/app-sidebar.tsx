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
import { authApi } from "@/lib/auth-api"
import { useMenus } from "@/hooks/use-menus"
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
  { title: "Dashboard", url: "/dashboard", icon: IconDashboard, group: "Utama" },
  { title: "Kelola Role & IAM", url: "/admin/roles", icon: IconShield, group: "Administrasi" },
  { title: "Pengaturan Akun", url: "/akun", icon: IconSettings, group: "Akun" },
]

const navSecondary = [{ title: "Bantuan", url: "/", icon: IconHelp }]

type SidebarUser = { name: string; email: string; avatar: string }

const initialUser: SidebarUser = {
  name: "Pengguna AlurDidik",
  email: "Memuat profil...",
  avatar: "/next.svg",
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = React.useState<SidebarUser>(initialUser)
  const [hasSession, setHasSession] = React.useState(false)

  React.useEffect(() => {
    queueMicrotask(() => {
      setHasSession(!!getSession())
    })
  }, [])
  const { menus, status: menusStatus } = useMenus({ enabled: hasSession })

  React.useEffect(() => {
    const session = getSession()
    if (!session) {
      // Defer to avoid synchronous setState-in-effect lint; also keeps SSR/client initial render consistent.
      queueMicrotask(() => {
        setUser((prev) => ({ ...prev, email: "Belum masuk" }))
      })
      return
    }

    queueMicrotask(() => {
      setUser((prev) => ({
        ...prev,
        name: session.fullName || session.username || prev.name,
        email: session.username || prev.email,
      }))
    })

    let active = true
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

  const navGroups = React.useMemo(() => {
    const source =
      menusStatus === "ready" && menus.length > 0
        ? menus.map((m) => ({
            title: m.label,
            url: m.path,
            icon: resolveMenuIcon(m.icon),
            group: m.group?.trim() || "Menu",
          }))
        : fallbackNavMain

    const grouped = new Map<string, { title: string; url: string; icon: typeof IconDashboard }[]>()
    for (const item of source) {
      const key = item.group || "Menu"
      const arr = grouped.get(key) ?? []
      arr.push({ title: item.title, url: item.url, icon: item.icon })
      grouped.set(key, arr)
    }
    return Array.from(grouped.entries()).map(([label, items]) => ({ label, items }))
  }, [menus, menusStatus])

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
        {navGroups.map((group, index) => (
          <NavMain key={`${group.label}-${index}`} label={group.label} items={group.items} />
        ))}
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
