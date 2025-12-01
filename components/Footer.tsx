"use client"

import { motion } from "framer-motion"
import { Music, Facebook, Twitter, Instagram, Linkedin } from "lucide-react"
import { usePathname } from "next/navigation"

export default function Footer() {

  const footerLinks = {
    About: ["About Us", "Blog", "Press", "Careers"],
    Support: ["Help Center", "Contact", "FAQ", "Accessibility"],
    Legal: ["Terms", "Privacy", "Cookies", "Compliance"],
  }

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  }

   const pathname = usePathname();
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
      return null;
    }
    

  return (
    <footer className="w-full bg-card/50 backdrop-blur-md border-t border-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12"
        >
          {/* Brand */}
          <motion.div variants={itemVariants} className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
                <Music className="w-5 h-5 text-black" />
              </div>
              <span className="font-bold text-xl">EventHub</span>
            </div>
            <p className="text-muted-foreground text-sm">
              Your ultimate destination for discovering and booking amazing events.
            </p>
          </motion.div>

          {/* Footer Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <motion.div key={category} variants={itemVariants}>
              <h4 className="font-semibold mb-4">{category}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-muted-foreground hover:text-accent transition-colors text-sm">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        {/* Divider */}
        <div className="border-t border-border/40 pt-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground text-sm">© 2025 EventHub. All rights reserved.</p>

            {/* Social Links */}
            <motion.div
              className="flex items-center gap-4"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <motion.a
                    key={social.label}
                    variants={itemVariants}
                    href={social.href}
                    aria-label={social.label}
                    className="p-2 hover:bg-accent/20 rounded-lg transition-colors"
                    whileHover={{ scale: 1.1 }}
                  >
                    <Icon className="w-5 h-5 text-muted-foreground hover:text-accent transition-colors" />
                  </motion.a>
                )
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </footer>
  )
}
