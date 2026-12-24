"use client"

import { useSyncExternalStore } from "react"
import { create } from "zustand"
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware"
import { DEFAULT_PERSONA_ID } from "@/data/fixtures/people"
import type { JourneyVisit } from "@/services/demo-service"

/** localStorage wrapped so private mode or blocked storage never throws. */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
    } catch {
      // per-viewer convenience only
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      // ignore
    }
  },
}

interface UiState {
  sidebarCollapsed: boolean
  personaId: string
  /** Explicit entry flag; a seeded default persona alone never grants dashboard access. */
  demoEntered: boolean
  /** Last chosen view per page, e.g. { inquiries: "board" }. */
  views: Record<string, string>
  demoGuideDismissed: boolean
  roleHintDismissed: boolean
  /** Last visit per demo-journey page (ISO time), for steps the data cannot show. */
  journeyVisits: Partial<Record<JourneyVisit, string>>
  setSidebarCollapsed: (value: boolean) => void
  setPersona: (userId: string) => void
  enterDemo: (userId: string) => void
  exitDemo: () => void
  setView: (page: string, view: string) => void
  setDemoGuideDismissed: (value: boolean) => void
  setRoleHintDismissed: (value: boolean) => void
  recordVisit: (key: JourneyVisit, at: string) => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      personaId: DEFAULT_PERSONA_ID,
      demoEntered: false,
      views: {},
      demoGuideDismissed: false,
      roleHintDismissed: false,
      journeyVisits: {},
      setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),
      setPersona: (userId) => set({ personaId: userId }),
      enterDemo: (userId) => set({ personaId: userId, demoEntered: true }),
      exitDemo: () => set({ demoEntered: false }),
      setView: (page, view) => set((state) => ({ views: { ...state.views, [page]: view } })),
      setDemoGuideDismissed: (value) => set({ demoGuideDismissed: value }),
      setRoleHintDismissed: (value) => set({ roleHintDismissed: value }),
      recordVisit: (key, at) => set((state) => ({ journeyVisits: { ...state.journeyVisits, [key]: at } })),
    }),
    {
      name: "nusavista-demo:ui",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: ({ sidebarCollapsed, personaId, demoEntered, views, demoGuideDismissed, roleHintDismissed, journeyVisits }) => ({
        sidebarCollapsed,
        personaId,
        demoEntered,
        views,
        demoGuideDismissed,
        roleHintDismissed,
        journeyVisits,
      }),
    },
  ),
)

const subscribeHydration = (onStoreChange: () => void) => useUiStore.persist.onFinishHydration(onStoreChange)

/** True only after the persisted UI store has rehydrated on the client. */
export function useUiHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => useUiStore.persist.hasHydrated(),
    () => false,
  )
}
