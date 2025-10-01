"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PhotoUpload } from "@/components/photo-upload"
import { Loader2, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"

interface AddRestaurantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultStatus: "want_to_go" | "been_there"
}

const cuisineTypes = [
  "Brasileiro",
  "Italiano",
  "Japonês",
  "Chinês",
  "Mexicano",
  "Francês",
  "Americano",
  "Árabe",
  "Indiano",
  "Tailandês",
  "Coreano",
  "Peruano",
  "Argentino",
  "Português",
  "Espanhol",
  "Grego",
  "Vegetariano",
  "Vegano",
  "Fast Food",
  "Pizzaria",
  "Churrascaria",
  "Frutos do Mar",
  "Outro",
]
const availableTags = [
  // 💸 Preço / Saúde (tons de verde e similares)
  { name: "Barato", color: "#22c55e" },        // green-500
  { name: "Médio", color: "#16a34a" },         // green-600
  { name: "Caro", color: "#15803d" },          // green-700
  { name: "Vegano", color: "#84cc16" },        // lime-500
  { name: "Saudável", color: "#10b981" },      // emerald-500

  // ☕️ Experiência / Ambiente (azuis e turquesa)
  { name: "Café/Brunch", color: "#14b8a6" },   // teal-500
  { name: "Rodízio", color: "#0d9488" },       // teal-600
  { name: "Ao ar livre", color: "#0ea5e9" },   // sky-500
  { name: "Música ao vivo", color: "#2563eb" },// blue-600
  { name: "Lugar Bonito", color: "#1d4ed8" },  // blue-700

  // ⭐️ Destaques (amarelo/laranja)
  { name: "Favorito", color: "#f59e0b" },      // amber-500
  { name: "Recomendado", color: "#f97316" },   // orange-500
  { name: "Tradicional", color: "#d97706" },   // amber-600
  { name: "Atendimento bom", color: "#ea580c" }, // orange-600

  // 🚫 Opinião final (vermelhos)
  { name: "Voltaria", color: "#dc2626" },      // red-600
  { name: "Não voltaria", color: "#ef4444" },  // red-500
]

const cuisineColors: Record<string, string> = {
  Brasileiro: "#C84444",
  Italiano: "#C84444",
  Japonês: "#C84444",
  Chinês: "#C84444",
  Mexicano: "#C84444",
  Francês: "#C84444",
  Americano: "#C84444",
  Árabe: "#C84444",
  Indiano: "#C84444",
  Tailandês: "#C84444",
  Coreano: "#C84444",
  Peruano: "#C84444",
  Argentino: "#C84444",
  Português: "#C84444",
  Espanhol: "#C84444",
  Grego: "#C84444",
  Vegetariano: "#C84444",
  Vegano: "#C84444",
  "Fast Food": "#C84444",
  Pizzaria: "#C84444",
  Churrascaria: "#C84444",
  "Frutos do Mar": "#C84444",
  Outro: "#C84444",
}

export function AddRestaurantDialog({ open, onOpenChange, defaultStatus }: AddRestaurantDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    cuisine_type: "",
    status: defaultStatus,
    notes: "",
    average_price: "",
  })
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null)
  const [selectedTags, setSelectedTags] = useState<Array<{ name: string; color: string }>>([])
  const [isLoading, setIsLoading] = useState(false)

  const uploadPhoto = async (file: File): Promise<string | null> => {
    try {
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          resolve(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      })
    } catch (error) {
      console.error("Error uploading photo:", error)
      return null
    }
  }

  const handleTagToggle = (tag: { name: string; color: string }) => {
    setSelectedTags((prev) => {
      const exists = prev.find((t) => t.name === tag.name)
      if (exists) {
        return prev.filter((t) => t.name !== tag.name)
      } else {
        return [...prev, tag]
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      let photoUrl = null
      if (selectedPhoto) {
        photoUrl = await uploadPhoto(selectedPhoto)
      }

      const { data: restaurant, error: restaurantError } = await supabase
        .from("restaurants")
        .insert({
          name: formData.name,
          address: formData.address,
          cuisine_type: formData.cuisine_type,
          status: formData.status,
          photo_url: photoUrl,
          average_price: formData.average_price ? parseFloat(formData.average_price.replace(/[^\d.-]/g, '')) : null,
        })
        .select()
        .single()

      if (restaurantError) {
        console.error("Error adding restaurant:", restaurantError)
        alert("Erro ao adicionar restaurante. Tente novamente.")
        return
      }

      if (selectedTags.length > 0 && restaurant) {
        const { data: tagsData, error: tagsError } = await supabase
          .from("tags")
          .select("id, name")
          .in(
            "name",
            selectedTags.map((t) => t.name),
          )

        if (!tagsError && tagsData) {
          const restaurantTags = tagsData.map((tag) => ({
            restaurant_id: restaurant.id,
            tag_id: tag.id,
          }))

          await supabase.from("restaurant_tags").insert(restaurantTags)
        }
      }

      setFormData({
        name: "",
        address: "",
        cuisine_type: "",
        status: defaultStatus,
        notes: "",
        average_price: "",
      })
      setSelectedPhoto(null)
      setSelectedTags([])

      onOpenChange(false)
      window.location.reload()
    } catch (error) {
      console.error("Error adding restaurant:", error)
      alert("Erro ao adicionar restaurante. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Restaurante</DialogTitle>
          <DialogDescription>Adicione um novo restaurante à sua lista.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nome do Restaurante</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Restaurante do João"
                required
                className="border-red-500 focus:border-red-600 focus:ring-red-500"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Endereço</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Ex: Rua das Flores, 123"
                required
                className="border-red-500 focus:border-red-600 focus:ring-red-500"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cuisine_type">Tipo de Culinária</Label>
              <Select
                value={formData.cuisine_type}
                onValueChange={(value) => setFormData({ ...formData, cuisine_type: value })}
              >
                <SelectTrigger className="border-red-500 focus:border-red-600 focus:ring-red-500">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  {cuisineTypes.map((type) => (
                    <SelectItem key={type} value={type} className="text-red-700">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="average_price">Valor Médio por Pessoa (opcional)</Label>
              <Input
                id="average_price"
                value={formData.average_price}
                onChange={(e) => setFormData({ ...formData, average_price: e.target.value })}
                placeholder="Ex: R$ 50,00"
                className="border-red-500 focus:border-red-600 focus:ring-red-500"
              />
            </div>
            <div className="grid gap-2">
              <Label>Tags (opcional)</Label>
              <div className="flex flex-wrap gap-2">
                {availableTags.map((tag) => {
                  const isSelected = selectedTags.find((t) => t.name === tag.name)
                  return (
                    <Badge
                      key={tag.name}
                      variant={isSelected ? "default" : "outline"}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      style={
                        isSelected
                          ? { backgroundColor: tag.color, borderColor: tag.color }
                          : { borderColor: tag.color, color: tag.color }
                      }
                      onClick={() => handleTagToggle(tag)}
                    >
                      {tag.name}
                      {isSelected && <X className="ml-1 h-3 w-3" />}
                    </Badge>
                  )
                })}
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Foto do Restaurante (opcional)</Label>
              <PhotoUpload
                onPhotoSelect={setSelectedPhoto}
                onPhotoRemove={() => setSelectedPhoto(null)}
                disabled={isLoading}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-red-500 text-red-500 hover:bg-red-50">
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading} className="bg-red-500 hover:bg-red-600 text-white">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Adicionar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
