"use client"
import { motion } from "framer-motion"
import { Calendar, MapPin, User, Heart } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Event } from "@/types/event"
import { format } from "date-fns"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface EventCardProps {
  event: Event
  index: number
}

export const EventCard = ({ event, index }: EventCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false)
  const route = useRouter()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -8 }}
    >
      <motion.div whileHover={{ boxShadow: "0 20px 40px rgba(74, 222, 128, 0.2)" }}>
        <Card className="group overflow-hidden border-primary/20 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
          {/* Image */}
          <div className="relative h-48 overflow-hidden">
            <motion.img
              src={event.bannerImage || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600"}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125"
              whileHover={{ scale: 1.1 }}
            />
            <motion.div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

            {/* Category Badge */}
            <motion.div
              className="absolute top-3 left-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 + 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              <Badge className="bg-gradient-to-r from-primary to-accent text-white border-0 shadow-lg">
                {event.category.name}
              </Badge>
            </motion.div>

            {/* Favorite Button */}
            <motion.div className="absolute top-3 right-3" whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation()
                  setIsFavorite(!isFavorite)
                }}
                className="h-9 w-9 rounded-full bg-white/95 hover:bg-primary/20 hover:text-white transition-all"
              >
                <motion.div
                  initial={false}
                  animate={{ scale: isFavorite ? 1.2 : 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
                    }`}
                  />
                </motion.div>
              </Button>
            </motion.div>

            {/* Event Type Badge */}
            <motion.div
              className="absolute bottom-3 right-3"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 + 0.15 }}
            >
              <Badge className="bg-white/95 text-foreground border-0 shadow-md font-semibold">
                {event.eventType === "online" ? "🌐 Online" : "📍 Physical"}
              </Badge>
            </motion.div>
          </div>

          {/* Content */}
          <motion.div
            className="p-5 space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 + 0.2 }}
          >
            {/* Title */}
            <motion.h3
              className="text-lg font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors"
              whileHover={{ x: 4 }}
            >
              {event.title}
            </motion.h3>

            {/* Organizer */}
            <motion.div
              className="flex items-center gap-2 text-sm text-muted-foreground"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 + 0.25 }}
            >
              <motion.div whileHover={{ rotate: 20, scale: 1.2 }}>
                <User className="h-4 w-4 text-primary" />
              </motion.div>
              <span>{event.organizer.name}</span>
            </motion.div>

            {/* Date & Location */}
            <div className="space-y-2">
              <motion.div
                className="flex items-center gap-2 text-sm text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                whileHover={{ x: 4 }}
              >
                <motion.div whileHover={{ rotate: -20, scale: 1.2 }}>
                  <Calendar className="h-4 w-4 text-primary" />
                </motion.div>
                <span>{format(new Date(event.startDate), "MMM dd, yyyy • h:mm a")}</span>
              </motion.div>

              <motion.div
                className="flex items-center gap-2 text-sm text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.1 + 0.35 }}
                whileHover={{ x: 4 }}
              >
                <motion.div whileHover={{ rotate: 10, scale: 1.2 }}>
                  <MapPin className="h-4 w-4 text-accent" />
                </motion.div>
                <span className="line-clamp-1">{event.location}</span>
              </motion.div>
            </div>

            {/* Footer */}
            <motion.div
              className="flex items-center justify-between pt-3 border-t border-primary/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.1 + 0.4 }}
            >
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs text-primary">
                  {event.status}
                </Badge>
                <span className="text-xs text-muted-foreground font-medium">{event.capacity} spots</span>
              </div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={() => {
                    route.push(`eventdetails/${event.id}`)
                  }}
                  size="sm"
                  className="bg-gradient-to-r from-primary to-accent text-white border-0 shadow-lg hover:shadow-xl font-semibold"
                >
                  Book Now
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </Card>
      </motion.div>
    </motion.div>
  )
}
