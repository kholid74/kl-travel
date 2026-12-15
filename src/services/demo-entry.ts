import type { Role, RoleKey, User } from "@/domain/entities"

export const ROLE_ORDER: RoleKey[] = ["owner", "sales", "operations", "finance", "content"]

export type DemoUser = Pick<User, "id" | "name" | "title" | "roleId" | "status">

export interface DemoRoleOption {
  role: Role
  users: DemoUser[]
}

function toList<T>(input: T[] | Record<string, T> | undefined): T[] {
  if (!input) return []
  return Array.isArray(input) ? input : Object.values(input)
}

function toMap<T extends { id: string }>(input: T[] | Record<string, T> | undefined): Record<string, T> {
  if (!input) return {}
  if (!Array.isArray(input)) return input
  return Object.fromEntries(input.map((item) => [item.id, item]))
}

/** Groups active team members by role in canonical role order. */
export function getDemoRoleOptions(
  users: DemoUser[] | Record<string, DemoUser> | undefined,
  roles: Role[] | Record<string, Role> | undefined,
): DemoRoleOption[] {
  const activeUsers = toList(users).filter((user) => user.status === "active")
  const usersByRole = new Map<string, DemoUser[]>()
  for (const user of activeUsers) {
    const group = usersByRole.get(user.roleId)
    if (group) group.push(user)
    else usersByRole.set(user.roleId, [user])
  }

  return toList(roles)
    .slice()
    .sort((a, b) => {
      const ia = ROLE_ORDER.indexOf(a.key)
      const ib = ROLE_ORDER.indexOf(b.key)
      return (ia === -1 ? ROLE_ORDER.length : ia) - (ib === -1 ? ROLE_ORDER.length : ib)
    })
    .map((role) => ({ role, users: usersByRole.get(role.id) ?? [] }))
    .filter((option) => option.users.length > 0)
}

/** Picks the default Owner role and persona for a fresh demo entry. */
export function getDefaultDemoSelection(
  options: DemoRoleOption[],
  preferredOwnerId?: string,
): { roleId: string; userId: string } | null {
  if (options.length === 0) return null
  const ownerOption = options.find((option) => option.role.key === "owner") ?? options[0]
  const preferredUser = preferredOwnerId
    ? ownerOption.users.find((user) => user.id === preferredOwnerId)
    : undefined
  const user = preferredUser ?? ownerOption.users[0]
  if (!user) return null
  return { roleId: ownerOption.role.id, userId: user.id }
}

/** Resolves a persona only when the user exists, is active, and has a valid role. */
export function resolveActiveDemoUser(
  users: DemoUser[] | Record<string, DemoUser> | undefined,
  roles: Role[] | Record<string, Role> | undefined,
  personaId: string | null | undefined,
): { user: DemoUser; role: Role } | null {
  if (typeof personaId !== "string" || personaId.length === 0) return null
  const userMap = toMap(users)
  const roleMap = toMap(roles)
  const user = userMap[personaId]
  if (!user || user.status !== "active") return null
  const role = roleMap[user.roleId]
  if (!role) return null
  return { user, role }
}

/** Allows only internal `/dashboard` targets after login. */
export function sanitizeDashboardRedirect(next: string | null | undefined): string {
  if (typeof next !== "string") return "/dashboard"
  const trimmed = next.trim()
  if (
    trimmed === "/dashboard" ||
    trimmed.startsWith("/dashboard/") ||
    trimmed.startsWith("/dashboard?") ||
    trimmed.startsWith("/dashboard#")
  ) {
    if (!trimmed.startsWith("//")) return trimmed
  }
  return "/dashboard"
}

export function buildLoginHref(pathname: string, search?: string): string {
  const fullPath = search ? `${pathname}?${search}` : pathname
  const target = sanitizeDashboardRedirect(fullPath)
  if (target === "/dashboard") return "/login"
  return `/login?next=${encodeURIComponent(target)}`
}
