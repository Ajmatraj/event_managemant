"use client"

import type React from "react"
import { useState } from "react"
import { motion } from "framer-motion"
import { Mail, Phone, MapPin, Send, CheckCircle, Clock, Globe } from "lucide-react"
import { toast, ToastContainer } from "react-toastify"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    inquiryType: "",
    subject: "",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  }

  const contactInfo = [
    {
      icon: Phone,
      title: "Phone Support",
      value: "+1 (555) 123-4567",
      description: "Mon-Fri, 9AM-6PM EST",
      secondaryValue: "+1 (555) 987-6543",
      secondaryDesc: "International Support",
    },
    {
      icon: Mail,
      title: "Email Support",
      value: "support@eventhub.com",
      description: "General inquiries",
      secondaryValue: "partnerships@eventhub.com",
      secondaryDesc: "Business partnerships",
    },
    {
      icon: MapPin,
      title: "Office Location",
      value: "123 Event Street, NYC 10001",
      description: "United States",
      secondaryValue: "Suite 500, Building A",
      secondaryDesc: "Open 9 AM - 6 PM",
    },
  ]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    // Simulate API call
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstname: formData.firstName,
          lastname: formData.lastName,
          email: formData.email,
          inquryType: formData.inquiryType,
          subject: formData.subject,
          message: formData.message,
        }),
      })
      
      if (response.ok) {
        setSubmitted(true)
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          inquiryType: "",
          subject: "",
          message: "",
        })
      }

      toast.success("Your message has been sent successfully!")

      setTimeout(() => {
        setSubmitted(false)
      }
      , 5000)
      
    } catch (error) {
      console.error("Error submitting contact form:", error)
      toast.error("Failed to send your message. Please try again later.")
    } finally {
      setIsLoading(false)

    }
  }

  return (
    <>
    <ToastContainer />
    <main className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative w-full min-h-96 flex flex-col items-center justify-center text-center py-20 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <motion.div
            className="absolute top-10 right-20 w-72 h-72 bg-green-500/10 rounded-full blur-3xl"
            animate={{
              y: [0, -30, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 6,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute -bottom-10 -left-10 w-80 h-80 bg-green-500/5 rounded-full blur-3xl"
            animate={{
              y: [0, 30, 0],
              scale: [1, 0.9, 1],
            }}
            transition={{
              duration: 8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: 1,
            }}
          />
        </div>

        <motion.div
          className="relative z-10 max-w-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-block mb-6 px-4 py-2 bg-green-500/10 backdrop-blur-sm border border-green-500/30 rounded-full">
            <p className="text-sm font-semibold text-green-400">CONTACT US</p>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight tracking-tight text-balance">
            Get in Touch with
            <motion.span
              animate={{ backgroundPosition: ["0% center", "100% center"] }}
              transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY }}
              className="block bg-gradient-to-r from-green-400 to-green-500 bg-clip-text text-transparent"
            >
              Our Team
            </motion.span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
            Have questions about tickets, events, partnerships, or need technical support? We're here to help and ready
            to assist you with any inquiries.
          </p>
        </motion.div>
      </section>

      {/* Contact Information Cards */}
      <section className="relative py-20 px-4 sm:px-6 bg-gradient-to-b from-background to-background/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {contactInfo.map((info, index) => {
              const Icon = info.icon
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{ y: -8, boxShadow: "0 20px 50px rgba(34, 197, 94, 0.15)" }}
                  className="p-8 bg-card/50 backdrop-blur-md border border-border/40 rounded-2xl hover:border-green-500/50 transition-all duration-300 group"
                >
                  <div className="p-4 bg-gradient-to-br from-green-400/20 to-green-500/20 rounded-xl w-fit mb-6 group-hover:from-green-400/30 group-hover:to-green-500/30 transition-colors">
                    <Icon className="w-6 h-6 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold mb-4 text-foreground group-hover:text-green-400 transition-colors">
                    {info.title}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="font-semibold text-foreground text-lg">{info.value}</p>
                      <p className="text-sm text-muted-foreground mt-1">{info.description}</p>
                    </div>
                    <div className="border-t border-border/20 pt-4">
                      <p className="font-semibold text-foreground">{info.secondaryValue}</p>
                      <p className="text-sm text-muted-foreground mt-1">{info.secondaryDesc}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Quick Info Cards */}
      <section className="relative py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div
              variants={itemVariants}
              className="p-8 bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 rounded-2xl"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <Clock className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Fast Response Time</h4>
                  <p className="text-muted-foreground">
                    We typically respond to all inquiries within 24 business hours. For urgent matters, call our support
                    line.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="p-8 bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 rounded-2xl"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <Globe className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h4 className="text-lg font-bold mb-2">Available Worldwide</h4>
                  <p className="text-muted-foreground">
                    We serve customers globally with multilingual support. Choose your preferred language during
                    contact.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4 text-balance">Send us a Message</h2>
              <p className="text-lg text-muted-foreground">
                Fill out the form below with your details and we'll get back to you promptly
              </p>
            </div>

            <motion.form
              onSubmit={handleSubmit}
              className="space-y-6 p-8 sm:p-12 bg-card/50 backdrop-blur-md border border-border/40 rounded-3xl shadow-xl"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {/* Name Fields */}
              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-semibold mb-2 text-foreground">
                    First Name <span className="text-green-400">*</span>
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 placeholder-muted-foreground/50"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-semibold mb-2 text-foreground">
                    Last Name <span className="text-green-400">*</span>
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 placeholder-muted-foreground/50"
                    placeholder="Doe"
                  />
                </div>
              </motion.div>

              {/* Email and Phone */}
              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold mb-2 text-foreground">
                    Email Address <span className="text-green-400">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 placeholder-muted-foreground/50"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold mb-2 text-foreground">
                    Phone Number <span className="text-green-400">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 placeholder-muted-foreground/50"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </motion.div>

              {/* Event Type and Subject */}
              <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="inquiryType" className="block text-sm font-semibold mb-2 text-foreground">
                    Inquiry Type <span className="text-green-400">*</span>
                  </label>
                  <select
                    id="inquiryType"
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                  >
                    <option value="">Select inquiry type</option>
                    <option value="ticket">Ticket Support</option>
                    <option value="event">Event Hosting</option>
                    <option value="partnership">Partnership</option>
                    <option value="technical">Technical Support</option>
                    <option value="refund">Refund Request</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold mb-2 text-foreground">
                    Subject <span className="text-green-400">*</span>
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 placeholder-muted-foreground/50"
                    placeholder="How can we help?"
                  />
                </div>
              </motion.div>

              {/* Message Field */}
              <motion.div variants={itemVariants}>
                <label htmlFor="message" className="block text-sm font-semibold mb-2 text-foreground">
                  Your Message <span className="text-green-400">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-5 py-3 bg-background border border-border/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 resize-none placeholder-muted-foreground/50"
                  placeholder="Tell us more about your inquiry. Please provide as much detail as possible..."
                />
              </motion.div>

              {/* Submit Button */}
              <motion.div variants={itemVariants}>
                <motion.button
                  type="submit"
                  disabled={isLoading || submitted}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-green-600 hover:from-green-700 hover:to-green-700 disabled:from-green-600/50 disabled:to-green-600/50 text-white rounded-xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  {submitted ? (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Message Sent Successfully!
                    </>
                  ) : isLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Message
                    </>
                  )}
                </motion.button>
              </motion.div>

              {/* Success Message */}
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="p-5 bg-green-500/20 border border-green-500/40 rounded-xl text-green-400 text-center font-semibold"
                >
                  Thank you for reaching out! We've received your message and will respond within 24 hours.
                </motion.div>
              )}
            </motion.form>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="relative py-20 px-4 sm:px-6 bg-gradient-to-b from-background/50 to-background">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-balance">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground">Find quick answers to common questions</p>
          </motion.div>

          <motion.div
            className="space-y-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                question: "What payment methods do you accept?",
                answer:
                  "We accept all major credit cards (Visa, Mastercard, American Express), debit cards, digital wallets (Apple Pay, Google Pay), and bank transfers for ticket purchases.",
              },
              {
                question: "Can I get a refund for my ticket?",
                answer:
                  "Refunds are available up to 48 hours before the event. For cancelled events, full refunds are issued automatically. Please review our refund policy for specific conditions.",
              },
              {
                question: "How do I transfer my ticket to someone else?",
                answer:
                  "You can transfer tickets through your account dashboard under 'My Tickets'. The recipient will receive a direct link to claim the ticket within minutes.",
              },
              {
                question: "How will I receive my ticket?",
                answer:
                  "Digital tickets are sent to your registered email immediately after purchase. You can display them on your phone at the venue or print them. Some events also support mobile passes.",
              },
              {
                question: "What if I have accessibility requirements?",
                answer:
                  "We offer accessible seating options for many events. Please contact our accessibility team at accessibility@eventhub.com with your specific needs.",
              },
              {
                question: "How do I report a problem with my order?",
                answer:
                  "Contact our support team using this form or call us directly. Include your order number for faster resolution. We're available Mon-Fri, 9AM-6PM EST.",
              },
            ].map((faq, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="p-6 bg-card/50 backdrop-blur-md border border-border/40 rounded-xl hover:border-green-500/50 transition-all duration-300 hover:shadow-lg"
              >
                <h3 className="font-bold text-lg mb-3 text-foreground text-balance">{faq.question}</h3>
                <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

    </main>
    </>
  )
}
