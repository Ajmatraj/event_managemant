import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Event } from "@/types/event";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

interface HeroCarouselProps {
  events: Event[];
}

export const HeroCarousel = ({ events }: HeroCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const route = useRouter();
  const featuredEvents = events.slice(0, 5);

  useEffect(() => {
    if (featuredEvents.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredEvents.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [featuredEvents.length]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredEvents.length) % featuredEvents.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredEvents.length);
  };

  // Get looped index for infinite carousel
  const getLoopedIndex = (index: number) => {
    return ((index % featuredEvents.length) + featuredEvents.length) % featuredEvents.length;
  };

  // Calculate position and style for each visible card
  const getCardStyle = (position: number) => {
    const isCenter = position === 0;
    const absPosition = Math.abs(position);
    
    if (absPosition > 1) return null; // Only show center and immediate neighbors
    
    return {
      x: position * (isCenter ? 0 : position > 0 ? 600 : -600),
      scale: isCenter ? 1 : 0.7,
      rotateY: position * 15,
      z: isCenter ? 0 : -300,
      opacity: isCenter ? 1 : 0.5,
      zIndex: isCenter ? 20 : 10 - absPosition,
    };
  };

  if (featuredEvents.length === 0) return null;

  return (
    <div className="relative w-full py-20 bg-gradient-to-b from-green-50 to-background/95 overflow-hidden dark:from-gray-900 dark:to-background/95">
      {/* 3D Perspective Container */}
      <div 
        className="relative h-[600px] w-full flex items-center justify-center"
        style={{ 
          perspective: "2500px",
          perspectiveOrigin: "50% 50%"
        }}
      >
        {/* Cards Container */}
        <div className="relative w-full h-full flex items-center justify-center">
          {[-1, 0, 1].map((position) => {
            const index = getLoopedIndex(currentIndex + position);
            const event = featuredEvents[index];
            const style = getCardStyle(position);
            if (!style) return null;
            
            const isCenter = position === 0;
            
            return (
              <motion.div
                key={`${index}-${position}`}
                className="absolute"
                animate={style}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 35,
                  mass: 0.8,
                }}
                style={{
                  transformStyle: "preserve-3d",
                }}
              >
                <motion.div
                  className={`relative rounded-3xl overflow-hidden ${
                    isCenter 
                      ? "border-2 border-primary/30 shadow-2xl" 
                      : "border border-border/20 shadow-xl"
                  }`}
                  style={{
                    width: isCenter ? "900px" : "400px",
                    height: isCenter ? "550px" : "400px",
                    transformStyle: "preserve-3d",
                  }}
                  whileHover={isCenter ? { scale: 1.01 } : {}}
                >
                  {/* Card Background */}
                  <motion.div
                  initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
                    style={{
                      backgroundImage: `url(${event.bannerImage || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200"})`,
                    }}
                  />
                  
                  {/* Gradient Overlay */}
                  <div className={`absolute inset-0 ${
                    isCenter 
                      ? "bg-gradient-to-t from-background via-background/50 to-transparent" 
                      : "bg-gradient-to-t from-background via-background/70 to-background/30"
                  }`} />
                  
                  {/* Content */}
                  {isCenter ? (
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15, duration: 0.5 }}
                      className="relative h-full flex flex-col justify-end p-10"
                    >
                      {/* Featured Badge */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.25 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 mb-4 w-fit"
                      >
                        <span className="text-xs font-bold text-foreground tracking-wider">
                          FEATURED EVENT
                        </span>
                      </motion.div>

                      <h2 className="text-5xl font-bold text-foreground mb-4 line-clamp-2">
                        {event.title}
                      </h2>
                      
                      <p className="text-lg text-muted-foreground mb-6 line-clamp-3 max-w-2xl">
                        {event.description}
                      </p>

                      <div className="flex flex-wrap gap-4 mb-6">
                        <motion.div 
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-background/50 backdrop-blur-sm"
                          whileHover={{ scale: 1.05 }}
                        >
                          <Calendar className="h-5 w-5 text-primary" />
                          <span className="text-sm font-semibold text-foreground">
                            {format(new Date(event.startDate), "MMM dd, yyyy")}
                          </span>
                        </motion.div>
                        <motion.div 
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-background/50 backdrop-blur-sm"
                          whileHover={{ scale: 1.05 }}
                        >
                          <MapPin className="h-5 w-5 text-primary" />
                          <span className="text-sm font-semibold text-foreground">
                            {event.location}
                          </span>
                        </motion.div>
                      </div>

                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button 
                        onClick={()=>{route.push(`/eventdetails/${event.id}`)}}
                          size="lg"
                          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-6 text-base rounded-xl shadow-lg"
                        >
                          View Full Details
                        </Button>
                      </motion.div>
                    </motion.div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center p-6">
                      <div className="text-center">
                        <h3 className="text-xl font-bold text-foreground line-clamp-3">
                          {event.title}
                        </h3>
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-8 pointer-events-none z-30">
          <motion.div
            className="pointer-events-auto"
            whileHover={{ scale: 1.15, x: -5 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevious}
              className="h-14 w-14 rounded-full bg-background/90 backdrop-blur-md hover:bg-background border-2 border-primary/30 shadow-xl hover:shadow-2xl transition-all"
            >
              <ChevronLeft className="h-6 w-6 text-primary" />
            </Button>
          </motion.div>
          
          <motion.div
            className="pointer-events-auto"
            whileHover={{ scale: 1.15, x: 5 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              className="h-14 w-14 rounded-full bg-background/90 backdrop-blur-md hover:bg-background border-2 border-primary/30 shadow-xl hover:shadow-2xl transition-all"
            >
              <ChevronRight className="h-6 w-6 text-primary" />
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Indicators */}
      <div className="flex justify-center gap-2 mt-10">
        {featuredEvents.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`rounded-full transition-all duration-300 ${
              index === currentIndex
                ? "h-2.5 w-12 bg-primary shadow-lg shadow-primary/50"
                : "h-2.5 w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
          />
        ))}
      </div>
    </div>
  );
};
