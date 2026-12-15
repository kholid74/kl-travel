import type { Metadata } from "next"
import { ThemeScope } from "@/components/theme-scope"
import { Toaster } from "@/components/ui/sonner"
import { DemoLogin } from "@/features/demo/components/demo-login"

export const metadata: Metadata = {
  title: "Masuk ke NusaVista",
  description: "Pilih akun demo untuk menjelajahi dashboard operasional NusaVista Journey.",
}

export default function LoginPage() {
  return (
    <ThemeScope scope="dashboard" className="min-h-svh">
      <DemoLogin />
      <Toaster />
    </ThemeScope>
  )
}
