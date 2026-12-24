"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { usePersona } from "@/hooks/use-persona"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { findNavItem, getVisibleDashboardNav } from "./nav-config"

export function SidebarNav({ pathname, collapsed = false, onNavigate }: { pathname: string; collapsed?: boolean; onNavigate?: () => void }) {
  const { can } = usePersona()
  const groups = getVisibleDashboardNav(can)
  const active = findNavItem(pathname)?.item.href
  return (
    <nav aria-label="Navigasi dashboard" className="flex flex-col gap-2.5 px-3 py-2.5">
      {groups.map((group) => (
        <div key={group.label}>
          <p className={cn("mb-0.5 px-3 text-[0.625rem] font-semibold tracking-[0.12em] text-ivory-50/55 uppercase", collapsed && "sr-only")}>
            {group.label}
          </p>
          <ul className="grid gap-0.5">
            {group.items.map((item) => {
              const isActive = item.href === active
              const link = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex h-[30px] items-center gap-2.5 rounded-md px-3 text-[0.8125rem] text-ivory-50/80 outline-none transition-colors hover:bg-ivory-50/8 hover:text-ivory-50 focus-visible:ring-2 focus-visible:ring-lagoon-300",
                    isActive && "bg-ivory-50/12 font-medium text-ivory-50",
                    collapsed && "justify-center px-0",
                  )}
                >
                  {isActive && <span aria-hidden="true" className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-lagoon-300" />}
                  <item.icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className={cn(collapsed && "sr-only")}>{item.label}</span>
                </Link>
              )
              return (
                <li key={item.href}>
                  {collapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{link}</TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  ) : (
                    link
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
