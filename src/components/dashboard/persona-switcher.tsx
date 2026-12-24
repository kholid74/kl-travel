"use client"

import { useRouter } from "next/navigation"
import { Check, ChevronsUpDown, LogOut, X } from "lucide-react"
import { getSeedTeam } from "@/services/catalog-server"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDbStore } from "@/stores/db-store"
import { useUiHydrated, useUiStore } from "@/stores/ui-store"

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
}

/** "Lihat sebagai": demo replacement for login (CONTEXT.md → Persona). */
export function PersonaSwitcher() {
  const router = useRouter()
  const hydrated = useUiHydrated()
  const personaId = useUiStore((state) => state.personaId)
  const setPersona = useUiStore((state) => state.setPersona)
  const exitDemo = useUiStore((state) => state.exitDemo)
  const roleHintDismissed = useUiStore((state) => state.roleHintDismissed)
  const setRoleHintDismissed = useUiStore((state) => state.setRoleHintDismissed)
  const users = useDbStore((state) => state.db?.users)
  const roles = useDbStore((state) => state.db?.roles)

  const seed = getSeedTeam()
  const list = (users ? Object.values(users) : seed.users).filter((user) => user.status === "active")
  const roleName = (roleId: string) => (roles?.[roleId] ?? seed.roles.find((role) => role.id === roleId))?.name ?? ""
  const current = list.find((user) => user.id === personaId) ?? list[0]
  const showHint = hydrated && !roleHintDismissed

  return (
    <div className="relative">
      <DropdownMenu onOpenChange={(open) => { if (open && !roleHintDismissed) setRoleHintDismissed(true) }}>
        <DropdownMenuTrigger className="flex h-10 items-center gap-2.5 rounded-md px-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex size-8 items-center justify-center rounded-full bg-ocean-800 text-xs font-semibold text-white">
            {initials(current.name)}
          </span>
          <span className="hidden flex-col leading-tight md:flex">
            <span className="text-sm font-medium text-foreground">{current.name}</span>
            <span className="text-xs text-muted-foreground">{roleName(current.roleId)}</span>
          </span>
          <ChevronsUpDown className="hidden size-3.5 text-muted-foreground md:block" aria-hidden="true" />
          <span className="sr-only">Ganti persona</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            Lihat dashboard sebagai (simulasi, tanpa login)
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {list.map((user) => (
            <DropdownMenuItem
              key={user.id}
              onSelect={() => {
                setPersona(user.id)
                if (!roleHintDismissed) setRoleHintDismissed(true)
              }}
              className="gap-2.5 py-2"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-muted text-[0.6875rem] font-semibold">
                {initials(user.name)}
              </span>
              <span className="flex flex-1 flex-col">
                <span className="text-sm">{user.name}</span>
                <span className="text-xs text-muted-foreground">{roleName(user.roleId)}</span>
              </span>
              {user.id === current.id && <Check className="size-4" aria-hidden="true" />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => {
              exitDemo()
              router.replace("/login")
            }}
            className="gap-2.5 py-2 text-muted-foreground focus:text-foreground"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>Keluar dari demo</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {showHint && (
        <div
          role="status"
          className="absolute top-[calc(100%+6px)] right-0 z-40 flex items-center gap-2 rounded-md border border-ocean-800/15 bg-ocean-950 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-ivory-50 shadow-md"
        >
          <span
            aria-hidden="true"
            className="absolute -top-1 right-6 size-2 rotate-45 border-t border-l border-ocean-800/15 bg-ocean-950"
          />
          <span>Coba ganti peran tim</span>
          <button
            type="button"
            onClick={() => setRoleHintDismissed(true)}
            aria-label="Tutup petunjuk ganti peran"
            className="rounded-sm p-0.5 text-ivory-50/70 outline-none hover:bg-ivory-50/15 hover:text-ivory-50 focus-visible:ring-2 focus-visible:ring-lagoon-300"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
