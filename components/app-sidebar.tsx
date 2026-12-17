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

import { NavMain, type NavItem } from "@/components/nav-main"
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

const fallbackNavMain: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: IconDashboard },
  { title: "Kelola Role & IAM", url: "/admin/roles", icon: IconShield },
  { title: "Pengaturan Akun", url: "/akun", icon: IconSettings },
]

const navSecondary = [{ title: "Bantuan", url: "/", icon: IconHelp }]

type SidebarUser = { name: string; email: string; avatar: string }

const initialUser: SidebarUser = {
  name: "Pengguna AlurDidik",
  email: "Memuat profil...",
  avatar: "/next.svg",
}

type MenuTreeNode = {
  id: number
  code: string
  label: string
  path: string
  icon: string
  group: string
  sort_order: number
  is_active: boolean
  parent_id?: number | null
  children?: MenuTreeNode[]
}

function sortMenus(items: MenuTreeNode[]): MenuTreeNode[] {
  return [...items]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.label.localeCompare(b.label))
    .map((item) => ({ ...item, children: item.children ? sortMenus(item.children) : [] }))
}

function toNavItems(items: MenuTreeNode[]): NavItem[] {
  return sortMenus(items)
    .filter((m) => m.is_active !== false)
    .map((m) => ({
      title: m.label,
      url: m.path || "#",
      icon: resolveMenuIcon(m.icon),
      children: m.children && m.children.length > 0 ? toNavItems(m.children) : undefined,
    }))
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
    if (menusStatus === "ready" && menus.length > 0) {
      const grouped = new Map<string, MenuTreeNode[]>()
      for (const item of sortMenus(menus as MenuTreeNode[])) {
        if (item.is_active === false) continue
        const key = item.group?.trim() || "Menu"
        const arr = grouped.get(key) ?? []
        arr.push(item)
        grouped.set(key, arr)
      }
      return Array.from(grouped.entries()).map(([label, items]) => ({
        label,
        items: toNavItems(items),
      }))
    }

    return [
      {
        label: "Utama",
        items: fallbackNavMain,
      },
    ]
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
