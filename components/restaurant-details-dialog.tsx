"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { MapPin, Utensils, Plus, Star, Edit, X, Trash2, CheckCircle } from "lucide-react"
import { AddDishDialog } from "@/components/add-dish-dialog"
import { createClient } from "@/lib/supabase/client"

interface Restaurant {
  id: string
  name: string
  address: string
  cuisine_type: string
  status: "want_to_go" | "been_there"
  photo_url?: string
  created_at: string
  tags?: Array<{
    id: string
    name: string
    color: string
  }>
}

interface Dish {
  id: string
  name: string
  rating?: number
  notes?: string
  photo_url?: string
  restaurant_id: string
}

interface RestaurantDetailsDialogProps {
  restaurant: Restaurant
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: () => void
}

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



export function RestaurantDetailsDialog({ restaurant, open, onOpenChange, onUpdate }: RestaurantDetailsDialogProps) {
  const [dishes, setDishes] = useState<Dish[]>([])
  const [isAddDishOpen, setIsAddDishOpen] = useState(false)
  const [isEditingTags, setIsEditingTags] = useState(false)
  const [selectedTags, setSelectedTags] = useState<Array<{ name: string; color: string }>>([])

  useEffect(() => {
    if (open && restaurant.status === "been_there") {
      fetchDishes()
    }
    if (open) {
      setSelectedTags(restaurant.tags?.map((tag) => ({ name: tag.name, color: tag.color })) || [])
    }
  }, [open, restaurant.id, restaurant.tags])

  const fetchDishes = async () => {
    try {
      const supabase = createClient()
      const { data: dishesData, error } = await supabase
        .from("dishes")
        .select("*")
        .eq("restaurant_id", restaurant.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching dishes:", error)
        return
      }
      setDishes(dishesData || [])
    } catch (error) {
      console.error("Error fetching dishes:", error)
    }
  }

  const handleDishAdded = () => {
    fetchDishes()
  }

  const handleTagToggle = (tag: { name: string; color: string }) => {
    setSelectedTags((prev) => {
      const exists = prev.find((t) => t.name === tag.name)
      return exists ? prev.filter((t) => t.name !== tag.name) : [...prev, tag]
    })
  }

  const handleSaveTags = async () => {
    try {
      const supabase = createClient()
      await supabase.from("restaurant_tags").delete().eq("restaurant_id", restaurant.id)

      if (selectedTags.length > 0) {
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

      setIsEditingTags(false)
      onUpdate()
    } catch (error) {
      console.error("Error updating tags:", error)
      alert("Erro ao atualizar tags. Tente novamente.")
    }
  }

  // ➕ NOVO: excluir restaurante
  const handleDeleteRestaurant = async () => {
    if (!confirm("Tem certeza que deseja excluir este restaurante?")) return
    try {
      const supabase = createClient()
      const { error } = await supabase.from("restaurants").delete().eq("id", restaurant.id)
      if (error) throw error
      onUpdate()
      onOpenChange(false)
    } catch (error) {
      console.error("Error deleting restaurant:", error)
      alert("Erro ao excluir restaurante.")
    }
  }

  // ➕ NOVO: alternar status
  const handleToggleStatus = async () => {
    try {
      const supabase = createClient()
      const newStatus = restaurant.status === "want_to_go" ? "been_there" : "want_to_go"
      const { error } = await supabase.from("restaurants").update({ status: newStatus }).eq("id", restaurant.id)
      if (error) throw error
      onUpdate()
    } catch (error) {
      console.error("Error updating status:", error)
      alert("Erro ao atualizar status.")
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{restaurant.name}</DialogTitle>
            <DialogDescription className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4" />
              {restaurant.address}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {restaurant.photo_url && (
              <div className="aspect-video overflow-hidden rounded-lg">
                <img
                  src={restaurant.photo_url || "/placeholder.svg"}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* BOTÕES DE AÇÃO */}
            <div className="flex gap-2 justify-end">
              <Button size="sm" variant="outline" onClick={handleToggleStatus} className="gap-2">
                <CheckCircle className="h-4 w-4" />
                {restaurant.status === "want_to_go" ? "Marcar como Visitado" : "Marcar como Quero Ir"}
              </Button>
              <Button size="sm" variant="destructive" onClick={handleDeleteRestaurant} className="gap-2">
                <Trash2 className="h-4 w-4" />
                Excluir
              </Button>
            </div>

            {/* INFO PRINCIPAL */}
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="gap-1">
                  <Utensils className="h-3 w-3" />
                  {restaurant.cuisine_type}
                </Badge>
                <Badge variant={restaurant.status === "been_there" ? "default" : "outline"}>
                  {restaurant.status === "been_there" ? "Já Visitado" : "Quero Visitar"}
                </Badge>
              </div>
              {/* TAGS */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Tags:</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditingTags(!isEditingTags)}
                    className="h-6 px-2 text-xs"
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    {isEditingTags ? "Cancelar" : "Editar"}
                  </Button>
                </div>

                {isEditingTags ? (
                  <div className="space-y-3">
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
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveTags}>
                        Salvar Tags
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setIsEditingTags(false)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {restaurant.tags && restaurant.tags.length > 0 ? (
                      restaurant.tags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant="outline"
                          style={{
                            borderColor: tag.color,
                            color: tag.color,
                          }}
                        >
                          {tag.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">Nenhuma tag adicionada</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* PRATOS */}
            {restaurant.status === "been_there" && (
              <>
                <Separator />
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Pratos Experimentados</h3>
                    <Button size="sm" onClick={() => setIsAddDishOpen(true)} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Adicionar Prato
                    </Button>
                  </div>

                  {dishes.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Utensils className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Nenhum prato adicionado ainda</p>
                      <p className="text-sm">Adicione pratos que você experimentou neste restaurante</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {dishes.map((dish) => (
                        <div key={dish.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium">{dish.name}</h4>
                            {dish.rating && (
                              <div className="flex items-center gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < dish.rating! ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                          {dish.notes && <p className="text-sm text-muted-foreground">{dish.notes}</p>}
                          {dish.photo_url && (
                            <div className="aspect-video max-w-xs overflow-hidden rounded">
                              <img
                                src={dish.photo_url || "/placeholder.svg"}
                                alt={dish.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AddDishDialog
        restaurantId={restaurant.id}
        open={isAddDishOpen}
        onOpenChange={setIsAddDishOpen}
        onDishAdded={handleDishAdded}
      />
    </>
  )
}
