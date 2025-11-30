"use client"
import { cn } from "@/lib/utils"
import type { Event } from "@/hooks/useEvents"

interface EventsSidebarProps {
  events: Event[]
  selectedEventId: string | null
  onSelectEvent: (eventId: string) => void
  loading: boolean
}

export function EventsSidebar({ events, selectedEventId, onSelectEvent, loading }: EventsSidebarProps) {
  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-lg text-foreground">Events</h2>
        <p className="text-sm text-muted-foreground">Select an event to view tickets</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-muted-foreground">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground text-sm">No events found</div>
        ) : (
          <div className="space-y-2 p-3">
            {events.map((event) => (
              <button
                key={event.id}
                onClick={() => onSelectEvent(event.id)}
                className={cn(
                  "w-full text-left p-3 rounded-lg transition-colors border",
                  selectedEventId === event.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:bg-muted",
                )}
              >
                <div className="font-medium text-sm truncate">{event.title}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {new Date(event.startDate).toLocaleDateString()}
                </div>
                <div className="text-xs mt-1 opacity-75">{event.location}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
