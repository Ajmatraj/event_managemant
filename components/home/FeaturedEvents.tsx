"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Event {
    id: string;
    title: string;
    location: string;
    startDate: string;
    bannerImage: string;
    rating?: string;
}

export default function EventGrid() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const route = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/events");
        const data = await res.json();

        if (Array.isArray(data.events)) setEvents(data.events);
      } catch (e) {
        console.error("Error fetching events:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <section className="w-full py-20 px-4 sm:px-6">
      {/* ----------------------- HEADER ------------------------- */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl sm:text-5xl font-bold mb-4">Featured Events</h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Don't miss our handpicked selection of the most exciting events
        </p>
      </motion.div>

      {/* ----------------------- GRID ------------------------- */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* ---------------- LOADING SKELETONS ---------------- */}
        {loading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`skeleton-${i}`}
              className="w-full h-64 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse"
            />
          ))}

        {/* ---------------- REAL EVENTS ---------------- */}
        {!loading && Array.isArray(events) && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="contents"
          >
            {events.map((event) => (
              <motion.div
                key={event.id}
                variants={itemVariants}
                whileHover={{ y: -8 }}
                className="group overflow-hidden rounded-2xl bg-card/40 backdrop-blur-xl border border-border/30 hover:border-accent/40 transition-all duration-300"
              >
                {/* Banner Image */}
                <div className="relative overflow-hidden h-44">
                  <Image
                    src={event.bannerImage}
                    alt={event.title}
                    width={600}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>

                <div className="p-5">
                  {/* Title */}
                  <h3 className="text-lg font-bold mb-2 group-hover:text-accent transition-colors line-clamp-2">
                    {event.title}
                  </h3>

                  {/* Date + Location */}
                  <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {formatDate(event.startDate)}
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {event.location}
                    </div>
                  </div>

                  {/* Rating + Button */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="font-semibold">
                        {event.rating || "4.9"}
                      </span>
                    </div>

                    <Button
                    onClick={()=>{route.push(`/eventdetails/${event.id}`)}}
                    className="px-4 py-2 font-semibold rounded-lg">
                      Get Tickets
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
