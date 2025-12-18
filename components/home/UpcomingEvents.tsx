"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Image from "next/image";

// TYPES
interface Category {
  id: string;
  name: string;
  description?: string;
}

interface Event {
  id: string;
  title: string;
  location: string;
  startDate: string;
  bannerImage: string;
  attendees?: number;
  category: Category;
}

export default function UpcomingEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const route = useRouter();

  // Framer Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
  };

  // Fetch Events + Categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventRes = await fetch("/api/events");
        const eventData = await eventRes.json();

        const categoryRes = await fetch("/api/category");
        const categoryData = await categoryRes.json();

        setEvents(eventData.events);
        setCategories(categoryData.categories);
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter Logic
  const filteredEvents =
    filter === "all"
      ? events
      : events.filter(
          (ev) =>
            ev.category?.name.toLowerCase() === filter.toLowerCase()
        );

  // Format Date
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="w-full py-20 px-4 sm:px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            Upcoming Events
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Discover and book tickets for the hottest upcoming events
          </p>

          {/* Dynamic Category Filters */}
          <div className="flex flex-wrap justify-center gap-3">
            {/* Always include ALL */}
            <FilterButton
              label="all"
              active={filter === "all"}
              onClick={() => setFilter("all")}
            />

            {/* Dynamic Categories */}
            {categories.map((cat) => (
              <FilterButton
                key={cat.id}
                label={cat.name}
                active={filter === cat.name}
                onClick={() => setFilter(cat.name)}
              />
            ))}
          </div>
        </motion.div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Event Cards */}
        {!loading && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredEvents.map((event) => (
              <motion.div
                key={event.id}
                variants={itemVariants}
                whileHover={{ y: -10, scale: 1.02 }}
                className="p-6 bg-card/50 backdrop-blur-md border border-border/40 rounded-2xl hover:border-accent/50 transition-all cursor-pointer group"
              >
                {/* Banner */}
                <div className="relative h-44 mb-4 rounded-xl overflow-hidden">
                  <Image
                    src={event.bannerImage}
                    alt="evet banner"
                     width={600}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold mb-2 group-hover:text-accent transition-colors line-clamp-2">
                  {event.title}
                </h3>

                {/* Date + Location + Interest */}
                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> {formatDate(event.startDate)}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> {event.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {(event.attendees || 2500).toLocaleString()} interested
                  </div>
                </div>

                {/* CTA */}
                <Button
                onClick={()=>{route.push(`/eventdetails/${event.id}`)}}
                className="w-full py-2 font-semibold rounded-lg">
                  <Ticket className="w-4 h-4 mr-2" />
                  Get Tickets
                </Button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

// Small reusable filter button component
function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-6 py-2 rounded-full font-semibold transition-all ${
        active
          ? "bg-gradient-to-r from-green-500 to-green-600 text-black"
          : "bg-card/50 border border-border/40 text-foreground hover:border-accent/50"
      }`}
    >
      {label}
    </motion.button>
  );
}
