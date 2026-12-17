"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { Icon } from "@tabler/icons-react"
import * as React from "react"
import { Suspense } from "react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export type NavItem = {
  title: string
  url: string
  icon?: Icon | LucideIcon
  children?: NavItem[]
}

function isItemActive(pathname: string, url: string) {
  if (!url || url === "#") return false
  if (url === "/dashboard") return pathname === url
  return pathname === url || pathname.startsWith(`${url}/`)
}

function hasActiveDescendant(pathname: string, item: NavItem): boolean {
  if (isItemActive(pathname, item.url)) return true
  return (item.children ?? []).some((child) => hasActiveDescendant(pathname, child))
}

function NavTreeItems({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <>
      {items.map((item) => {
        const children = item.children?.filter(Boolean) ?? []
        const active = isItemActive(pathname, item.url)
        const childActive = children.some((c) => hasActiveDescendant(pathname, c))
        const defaultOpen = active || childActive
        const hasChildren = children.length > 0
        const hasLink = !!item.url && item.url !== "#"

        if (!hasChildren) {
          return (
            <SidebarMenuItem key={`${item.url}-${item.title}`}>
              <SidebarMenuButton asChild tooltip={item.title} isActive={active}>
                <Link href={item.url || "#"}>
                  {item.icon ? <item.icon /> : null}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        }

        return (
          <Collapsible key={`${item.url}-${item.title}`} asChild defaultOpen={defaultOpen} className="group/collapsible">
            <SidebarMenuItem>
              {hasLink ? (
                <SidebarMenuButton asChild tooltip={item.title} isActive={active}>
                  <Link href={item.url}>
                    {item.icon ? <item.icon /> : null}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              ) : (
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton tooltip={item.title} isActive={childActive}>
                    {item.icon ? <item.icon /> : null}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </CollapsibleTrigger>
              )}

              <CollapsibleTrigger asChild>
                <SidebarMenuAction
                  aria-label={`Buka/tutup submenu ${item.title}`}
                  className="transition-transform duration-200 data-[state=open]:rotate-90"
                >
                  <ChevronRight />
                </SidebarMenuAction>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <SidebarMenuSub>
                  {children.map((sub) => {
                    const subChildren = sub.children?.filter(Boolean) ?? []
                    const subActive = isItemActive(pathname, sub.url)
                    const subChildActive = subChildren.some((c) => hasActiveDescendant(pathname, c))
                    const subHasChildren = subChildren.length > 0
                    const subHasLink = !!sub.url && sub.url !== "#"

                    if (!subHasChildren) {
                      return (
                        <SidebarMenuSubItem key={`${sub.url}-${sub.title}`}>
                          <SidebarMenuSubButton asChild isActive={subActive} size="md">
                            <Link href={sub.url || "#"}>
                              <span>{sub.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      )
                    }

                    return (
                      <Collapsible key={`${sub.url}-${sub.title}`} asChild defaultOpen={subActive || subChildActive} className="group/sub-collapsible">
                        <SidebarMenuSubItem>
                          <div className="flex w-full items-center">
                            {subHasLink ? (
                              <SidebarMenuSubButton asChild isActive={subActive} size="md" className="flex-1 pr-7">
                                <Link href={sub.url}>
                                  <span>{sub.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            ) : (
                              <CollapsibleTrigger asChild>
                                <SidebarMenuSubButton isActive={subChildActive} size="md" className="flex-1 pr-7">
                                  <span>{sub.title}</span>
                                </SidebarMenuSubButton>
                              </CollapsibleTrigger>
                            )}
                            <CollapsibleTrigger asChild>
                              <button
                                type="button"
                                aria-label={`Buka/tutup submenu ${sub.title}`}
                                className="absolute right-1 inline-flex size-5 items-center justify-center rounded-md text-sidebar-foreground/70 ring-sidebar-ring outline-hidden transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 data-[state=open]:rotate-90"
                              >
                                <ChevronRight className="size-3.5" />
                              </button>
                            </CollapsibleTrigger>
                          </div>
                          <CollapsibleContent>
                            <SidebarMenuSub className="mx-0 border-l-0 px-0 pl-3">
                              {subChildren.map((leaf) => (
                                <SidebarMenuSubItem key={`${leaf.url}-${leaf.title}`}>
                                  <SidebarMenuSubButton asChild isActive={isItemActive(pathname, leaf.url)} size="sm">
                                    <Link href={leaf.url || "#"}>
                                      <span>{leaf.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuSubItem>
                      </Collapsible>
                    )
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        )
      })}
    </>
  )
}

function NavMainContent({
  items,
  label,
}: {
  label?: string
  items: NavItem[]
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      {label ? <SidebarGroupLabel>{label}</SidebarGroupLabel> : null}
      <SidebarGroupContent>
        <SidebarMenu>
          <NavTreeItems items={items} pathname={pathname} />
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export function NavMain(props: { label?: string; items: NavItem[] }) {
  return (
    <Suspense
      fallback={
        <SidebarGroup>
          {props.label ? <SidebarGroupLabel>{props.label}</SidebarGroupLabel> : null}
          <SidebarGroupContent>
            <SidebarMenu>
              {props.items.map((item) => (
                <SidebarMenuItem key={`${item.url}-${item.title}`}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link href={item.url || "#"}>
                      {item.icon ? <item.icon /> : null}
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      }
    >
      <NavMainContent {...props} />
    </Suspense>
  )
}
