"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Ticket, Search } from "lucide-react"
import MetaBalls from "./MetaBalls"
import { useRouter } from "next/navigation"

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState("")
  const route = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  }

  const titleVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1, ease: "easeOut" },
    },
  }

  return (
    <section className="relative w-full min-h-screen flex flex-col items-center justify-center text-center py-20 px-4 sm:px-6 overflow-hidden bg-background text-foreground">
      <div className="absolute inset-0 z-0 w-full h-full">
        <MetaBalls
          color={"#00FF88"}
          cursorBallColor={"#00FF88"}
          cursorBallSize={4}
          ballCount={10}
          animationSize={28}
          enableMouseInteraction={true}
          enableTransparency={true}
          hoverSmoothness={0.078}
          clumpFactor={2.5}
          speed={0.35}
        />
      </div>

      <motion.div className="relative z-10 max-w-5xl" variants={containerVariants} initial="hidden" animate="visible">
        {/* Badge */}
        <motion.div variants={itemVariants}>
          <div className="inline-block mb-6 px-4 py-2 bg-accent/20 backdrop-blur-sm border border-accent/40 rounded-full">
            <p className="text-sm font-semibold text-accent">✨ Discover Amazing Events</p>
          </div>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          variants={titleVariants}
          className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight tracking-tight text-balance"
        >
          Experience Live
          <motion.span
            animate={{ backgroundPosition: ["0% center", "100% center"] }}
            transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY }}
            className="block bg-gradient-to-r from-green-400 via-green-500 to-green-400 bg-clip-text text-transparent bg-200%"
          >
            Concerts & Events
          </motion.span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed"
        >
          Book tickets for concerts, conferences, festivals, and live events. Discover premium experiences and create
          unforgettable memories with exclusive access to the biggest shows.
        </motion.p>

        {/* Search Bar */}
        <motion.div variants={itemVariants} className="mb-8 max-w-2xl mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Search events, concerts, festivals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 bg-card/50 backdrop-blur-md border border-border/40 rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-accent/20 rounded-lg transition-colors">
              <Search className="w-5 h-5 text-accent" />
            </button>
          </div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={()=>{route.push('/event')}}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-black font-bold text-lg rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            <Ticket className="w-5 h-5" />
            Browse Events
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 border-2 border-accent/50 hover:bg-accent/20 rounded-xl font-bold text-lg transition-all duration-300 backdrop-blur-sm"
          >
            Learn More
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Floating Blobs */}
      <motion.div
        className="absolute top-20 right-10 w-32 h-32 bg-green-500/10 rounded-full blur-3xl"
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6, repeat: Number.POSITIVE_INFINITY }}
      />
      <motion.div
        className="absolute bottom-20 left-10 w-40 h-40 bg-green-500/10 rounded-full blur-3xl"
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, delay: 2 }}
      />
    </section>
  )
}
