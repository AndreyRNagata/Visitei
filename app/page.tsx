import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ChefHat } from "lucide-react"

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      {/* Vídeo de fundo */}
      <video
        autoPlay
        loop
        muted
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/fundo.mp4" type="video/mp4" />
      </video>

      {/* Overlay preto opaco */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Conteúdo centralizado */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center min-h-screen px-4">
        {/* ChefHat com fundo vermelho */}
        <div className="rounded-full p-4 mb-6" style={{ backgroundColor: "#C84444" }}>
          <ChefHat className="h-12 w-12 text-white" />
        </div>

        {/* Título */}
        <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4">
          Bem-vindo!
        </h1>

        {/* Subtítulo */}
        <p className="text-xl sm:text-2xl text-white/80 mb-8 max-w-2xl">
          Descubra novos sabores, organize seus restaurantes favoritos e deixe a sorte decidir onde vocês vão jantar hoje!
        </p>

        {/* Botão principal */}
        <Button
          asChild
          size="lg"
          className="px-8 py-4 text-white font-bold rounded-lg"
          style={{ backgroundColor: "#C84444" }}
        >
          <Link href="/dashboard">Entre Agora</Link>
        </Button>
      </div>
    </div>
  )
}
