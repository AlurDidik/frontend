"use client"

import * as React from "react"
import Link from "next/link"
import {
  type Icon,
  IconAdjustmentsHorizontal,
  IconArrowsExchange,
  IconAward,
  IconBell,
  IconBook,
  IconCalculator,
  IconCalendar,
  IconCalendarCheck,
  IconCalendarEvent,
  IconCalendarTime,
  IconChartBar,
  IconCircleCheck,
  IconClipboardList,
  IconClock,
  IconDashboard,
  IconDevices,
  IconFileCheck,
  IconFileDescription,
  IconFileDiff,
  IconFileImport,
  IconHelp,
  IconInbox,
  IconKey,
  IconLayoutGrid,
  IconListDetails,
  IconListTree,
  IconSend,
  IconSettings,
  IconShield,
  IconSpeakerphone,
  IconStack2,
  IconUserCheck,
  IconUserPlus,
  IconUsers,
  IconWand,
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
  SidebarRail,
} from "@/components/ui/sidebar"
import { authApi } from "@/lib/auth-api"
import { useMenus } from "@/hooks/use-menus"
import { getSession } from "@/lib/session"

const MENU_ICON_MAP: Record<string, Icon> = {
  "layout-dashboard": IconDashboard,
  shield: IconShield,
  users: IconUsers,
  "graduation-cap": IconUsers,
  "user-plus": IconUserPlus,
  "user-check": IconUserCheck,
  "user-cog": IconSettings,
  settings: IconSettings,
  "key-round": IconKey,
  "scroll-text": IconFileDescription,
  "file-text": IconFileDescription,
  "list-tree": IconListTree,
  "monitor-smartphone": IconDevices,
  calendar: IconCalendar,
  "calendar-days": IconCalendar,
  "calendar-range": IconCalendarEvent,
  "calendar-check": IconCalendarCheck,
  "calendar-check-2": IconCalendarCheck,
  "calendar-clock": IconCalendarTime,
  "file-input": IconFileImport,
  "file-check-2": IconFileCheck,
  "file-diff": IconFileDiff,
  "arrow-right-left": IconArrowsExchange,
  megaphone: IconSpeakerphone,
  inbox: IconInbox,
  layers: IconStack2,
  "book-open": IconBook,
  "book-copy": IconBook,
  "clipboard-list": IconClipboardList,
  "layout-grid": IconLayoutGrid,
  "wand-sparkles": IconWand,
  clock: IconClock,
  "chart-column": IconChartBar,
  "chart-bar": IconChartBar,
  "bar-chart": IconChartBar,
  award: IconAward,
  calculator: IconCalculator,
  send: IconSend,
  bell: IconBell,
  "sliders-horizontal": IconAdjustmentsHorizontal,
  "circle-check": IconCircleCheck,
}

function resolveMenuIcon(iconName: string): Icon {
  return MENU_ICON_MAP[iconName] ?? IconListDetails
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
  avatar: "",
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
            avatar: "",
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
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="AlurDidik" className="data-[slot=sidebar-menu-button]:p-1.5!">
              <Link href="/dashboard">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-[10px] font-semibold text-primary-foreground">
                  AD
                </span>
                <span className="truncate text-base font-semibold">AlurDidik</span>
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
      <SidebarRail />
    </Sidebar>
  )
}
