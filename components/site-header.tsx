import { ThemeToggle } from "@/components/theme-toggle"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

type SiteHeaderProps = {
  title?: string
  description?: string
}

export function SiteHeader({ title = "Dashboard", description }: SiteHeaderProps) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <div className="min-w-0 flex-1 py-2">
          <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">{title}</h1>
          {description ? <p className="truncate text-xs text-muted-foreground">{description}</p> : null}
        </div>
        <ThemeToggle className="shrink-0" />
      </div>
    </header>
  )
}
