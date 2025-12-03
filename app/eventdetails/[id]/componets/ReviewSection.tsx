"use client"

import type React from "react"

import { useEffect, useState, useMemo } from "react"
import axios from "axios"
import { useAuth } from "@/context/auth-context"
import { toast } from "react-toastify"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Star, Send, MessageCircle, Edit2, X } from "lucide-react"

export interface Review {
  id: string
  event_id: string
  user_id: string
  name: string
  rating: number
  comment: string
  created_at: string
  updated_at?: string
  avatar_url?: string
}

interface ReviewSectionProps {
  eventId: string
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  })
}

const getInitials = (name: string | undefined | null) => {
  if (!name || typeof name !== "string") return "U"
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export const ReviewSection = ({ eventId }: ReviewSectionProps) => {
  const { user } = useAuth()

  const typedUser = useMemo(() => {
    if (!user) return null
    return {
      id: (user as any).id,
      name: (user as any).name,
      avatar: (user as any).avatar_url,
    }
  }, [user])

  const [reviews, setReviews] = useState<Review[]>([])
  const [loadingReviews, setLoadingReviews] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState("")
  const [userReview, setUserReview] = useState<Review | null>(null)

  const stats = useMemo(() => {
    const total = reviews.length
    const avgRating = total > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : 0
    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }))
    return { total, avgRating, distribution }
  }, [reviews])

  const loadReviews = async () => {
    try {
      const res = await axios.get(`/api/reviews/event/${eventId}`)
      const sorted = [...(res.data.reviews || [])].sort(
        (a: Review, b: Review) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )

      setReviews(sorted)

      if (typedUser) {
        const existing = sorted.find((r: Review) => r.user_id === typedUser.id)
        setUserReview(existing || null)
        if (existing) {
          setRating(existing.rating)
          setComment(existing.comment)
          setEditingId(existing.id)
        }
      }
    } catch (err) {
      console.error("Error fetching reviews:", err)
      toast.error("Failed to load reviews")
    } finally {
      setLoadingReviews(false)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [eventId])

  useEffect(() => {
    if (!typedUser || reviews.length === 0) return
    const existing = reviews.find((r) => r.user_id === typedUser.id)
    setUserReview(existing || null)
    if (existing && !editingId) {
      setRating(existing.rating)
      setComment(existing.comment)
    }
  }, [typedUser, reviews])

 const handleSubmitReview = async (e: React.FormEvent) => {
  e.preventDefault()

  if (!typedUser) return toast.error("Please log in")
  if (!rating) return toast.error("Select rating first")
  if (comment.trim().length < 5) return toast.error("Minimum 5 characters required")

  setSubmitting(true)

  try {
    const token = localStorage.getItem("token")
    const payload = { event_id: eventId, rating, comment: comment.trim() }

    // 🔧 FIXED ROUTE — removed /user/
    if (userReview) {
      await axios.put(`/api/reviews/${userReview.id}`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        withCredentials: true,
      })

      toast.success("Review updated successfully")
    } else {
      await axios.post(`/api/reviews`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        withCredentials: true,
      })

      toast.success("Review posted successfully")
    }

    setRating(0)
    setComment("")
    setEditingId(null)
    await loadReviews()
  } catch (err) {
    console.error("Error submitting review:", err)
    toast.error("Error submitting review")
  } finally {
    setSubmitting(false)
  }
}


  const handleCancelEdit = () => {
    setEditingId(null)
    setRating(0)
    setComment("")
    setUserReview(null)
  }

  return (
    <div className="mt-16 pt-12 border-t border-border/40">
      <div className="flex items-center gap-3 mb-8 animate-fade-in">
        <div className="p-2 bg-primary/10 rounded-lg">
          <MessageCircle className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-3xl font-bold text-foreground">Reviews & Ratings</h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-8">
        {/* FORM SECTION */}
        <div className="lg:col-span-2 space-y-8">
          {/* STATS CARD */}
          <Card className="p-8 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/0 border border-primary/10 animate-slide-up">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="text-5xl font-bold text-primary mb-2">{stats.avgRating}</div>
                <div className="flex gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={16}
                      className={
                        i <= Math.round(Number.parseFloat(String(stats.avgRating)))
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">{stats.total} reviews</p>
              </div>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-2">
              {stats.distribution.map(({ star, count }) => (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-6">{star}★</span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500"
                      style={{
                        width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* REVIEW FORM */}
          <Card className="p-8 rounded-2xl border border-border/40 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <h3 className="text-xl font-semibold mb-6">{editingId ? "Edit Your Review" : "Share Your Experience"}</h3>

            <form onSubmit={handleSubmitReview} className="space-y-6">
              {/* Rating Stars */}
              <div>
                <label className="text-sm font-semibold mb-3 block text-foreground">Your Rating</label>
                <div className="flex gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        size={40}
                        className={`transition-all duration-200 ${
                          star <= (hoverRating || rating)
                            ? "fill-primary text-primary scale-110"
                            : "text-muted-foreground/30 hover:text-muted-foreground/50"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment Textarea */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="text-sm font-semibold text-foreground">Your Feedback</label>
                  <span className="text-xs text-muted-foreground">{comment.length}/500</span>
                </div>
                <Textarea
                  placeholder="Share your thoughts about this event..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value.slice(0, 500))}
                  maxLength={500}
                  className="min-h-32 resize-none border border-border/40 rounded-xl focus:border-primary transition-colors"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={submitting || !user}
                  className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all"
                >
                  <Send size={18} className="mr-2" />
                  {submitting ? "Submitting..." : editingId ? "Update Review" : "Post Review"}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={handleCancelEdit} className="px-6 bg-transparent">
                    <X size={18} />
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </div>

        {/* REVIEWS LIST SECTION */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-6">
            <h3 className="text-lg font-semibold">Latest Reviews</h3>
            {reviews.length > 0 && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
                {reviews.length}
              </span>
            )}
          </div>

          {loadingReviews ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <Card className="p-8 text-center border-dashed border-2 border-border/40">
              <MessageCircle className="w-8 h-8 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">No reviews yet. Be the first!</p>
            </Card>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin">
              {reviews.map((review, idx) => (
                <Card
  key={review.id}
  className="p-5 rounded-2xl border border-border/40 hover:shadow-md transition-all animate-slide-up"
  style={{ animationDelay: `${idx * 0.05}s` }}
>
  <div className="flex items-start gap-4">
    {/* Avatar */}
    <Avatar className="w-12 h-12">
      {review.avatar_url ? (
        <AvatarImage src={review.avatar_url} />
      ) : (
        <AvatarFallback>{getInitials(review.name)}</AvatarFallback>
      )}
    </Avatar>

    <div className="flex-1">
      {/* Name + Time */}
      <div className="flex justify-between items-center mb-1">
        <h4 className="font-semibold">{review.name}</h4>
        <span className="text-xs text-muted-foreground">{formatDate(review.created_at)}</span>
      </div>

      {/* Star rating */}
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={16}
            className={
              i <= review.rating
                ? "fill-primary text-primary"
                : "text-muted-foreground/30"
            }
          />
        ))}
      </div>

      {/* Comment */}
      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
        {review.comment}
      </p>

      {/* Edit own review */}
      {typedUser?.id === review.user_id && (
        <button
          type="button"
          onClick={() => {
            setEditingId(review.id)
            setRating(review.rating)
            setComment(review.comment)
          }}
          className="flex items-center gap-2 mt-3 text-primary text-sm hover:text-primary/80 transition-colors"
        >
          <Edit2 size={16} />
          Edit Review
        </button>
      )}
    </div>
  </div>
</Card>

              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
