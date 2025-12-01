"use client";

import axios from "axios";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Music,
  Mic2,
  Users,
  Lightbulb,
  Gamepad2,
  Film,
  LucideIcon
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  description: string;
}

type IconKey =
  | "concerts"
  | "concert"
  | "live concerts"
  | "comedy"
  | "conferences"
  | "workshop"
  | "workshops"
  | "gaming"
  | "festival"
  | "festivals";

const iconMapper: Record<IconKey, LucideIcon> = {
  concerts: Music,
  concert: Music,
  "live concerts": Music,
  comedy: Mic2,
  conferences: Users,
  workshop: Lightbulb,
  workshops: Lightbulb,
  gaming: Gamepad2,
  festival: Film,
  festivals: Film
};

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("/api/category");
        const data: Category[] = res.data.categories || [];
        setCategories(data);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const SkeletonCard = () => (
    <div className="w-40 h-36 bg-card/40 rounded-xl p-6 border border-border/30 animate-pulse">
      <div className="w-12 h-12 bg-gray-300/40 rounded-lg mx-auto mb-4" />
      <div className="w-20 h-3 bg-gray-300/40 rounded mx-auto mb-2" />
      <div className="w-28 h-2 bg-gray-300/40 rounded mx-auto" />
    </div>
  );

  return (
    <section className="w-full py-20 px-4 sm:px-6 bg-background">
      <div className="max-w-7xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            Browse by Category
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore events across multiple categories tailored to your interests
          </p>
        </motion.div>

        {/* Show skeleton before motion container to avoid missing animation */}
        {loading ? (
          <div className="flex flex-wrap gap-6 justify-center">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap gap-6 justify-center"
          >
            {categories.map((category) => {
              const keyName = category.name.toLowerCase() as IconKey;
              const Icon: LucideIcon = iconMapper[keyName] || Music;

              return (
                <motion.div
                  key={category.id}
                  variants={itemVariants}
                  whileHover={{ y: -8, scale: 1.05 }}
                  className="group p-6 w-40 bg-card/50 backdrop-blur-md border border-border/40 rounded-xl 
                    hover:border-accent/50 transition-all duration-300 cursor-pointer text-center"
                >
                  <div className="mb-3 flex justify-center">
                    <div className="p-3 bg-gradient-to-br from-green-500/20 to-green-500/10 rounded-lg 
                      group-hover:from-green-500/40 group-hover:to-green-500/30 transition-colors"
                    >
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                  </div>

                  <h3 className="font-semibold mb-1 group-hover:text-green-600 transition-colors">
                    {category.name}
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    {category.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
