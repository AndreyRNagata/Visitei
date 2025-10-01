import { Button } from "@/components/ui/button"
import { ChefHat } from "lucide-react"
import Link from "next/link"

export function DashboardHeader() {
  return (
    <header className="relative min-h-[80px]">
      {/* Imagem de fundo */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/fundoheader.jpg')" }}
      ></div>

      {/* Overlay escuro */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Conteúdo */}
      <div className="relative z-10 container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo e título */}
          <div className="flex items-center gap-3">
            {/* ChefHat com fundo vermelho */}
            <div className="rounded-full p-2" style={{ backgroundColor: "#C84444" }}>
              <ChefHat className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Se beber não coma</h1>
              <p className="text-sm text-white/80">Organize seus restaurantes favoritos</p>
            </div>
          </div>

          {/* Botão Roleta */}
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/roulette" className="gap-2 text-white">
                🎰 Roleta
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
