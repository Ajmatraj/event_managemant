"use client";

import { useState, useEffect, type FormEvent, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/auth-context";

interface EventFormProps {
  event?: any | null;
  eventTypes: { id: string; name: string }[];
  onCancel: () => void;
  onSubmit?: () => void;
}

export function EventForm({ event, eventTypes, onCancel, onSubmit }: EventFormProps) {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    shortSummary: "",
    fullDescription: "",
    date: "",
    location: "",
    eventTypeId: "",
    userId: user?.id || "",
    isFeatured: false,
  });

  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prefill data when editing
  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        shortSummary: event.shortSummary,
        fullDescription: event.fullDescription,
        date: event.date ? event.date.slice(0, 16) : "",
        location: event.location,
        eventTypeId: event.eventTypeId,
        userId: event.userId,
        isFeatured: event.isFeatured,
      });
      if (event.bannerImage?.url) setPreview(event.bannerImage.url);
    }
  }, [event]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, String(value));
      });

      if (bannerImage) data.append("bannerImage", bannerImage);

      const url = event
        ? `/api/events/${event.id}`
        : `/api/events`;

      const method = event ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        body: data,
      });

      if (!response.ok) {
        const err = await response.json();
        alert("Error: " + err.error);
        return;
      }

      alert(event ? "Event updated!" : "Event created!");

      if (onSubmit) onSubmit();
      onCancel();
    } catch (error) {
      console.error("Error submitting:", error);
      alert("Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Title */}
      <div className="space-y-2">
        <Label>Event Title *</Label>
        <Input name="title" value={formData.title} onChange={handleChange} required />
      </div>

      {/* Short Summary */}
      <div className="space-y-2">
        <Label>Short Summary *</Label>
        <Input
          name="shortSummary"
          value={formData.shortSummary}
          onChange={handleChange}
          placeholder="Short summary"
          required
        />
      </div>

      {/* Full Description */}
      <div className="space-y-2">
        <Label>Full Description *</Label>
        <Textarea
          name="fullDescription"
          value={formData.fullDescription}
          onChange={handleChange}
          rows={4}
          required
        />
      </div>

      {/* Event Type */}
      <div className="space-y-2">
        <Label>Event Type *</Label>
        <select
          name="eventTypeId"
          value={formData.eventTypeId}
          onChange={handleChange}
          className="border w-full p-2 rounded"
          required
        >
          <option value="">Select type</option>
          {eventTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Date */}
      <div className="space-y-2">
        <Label>Date *</Label>
        <Input
          type="datetime-local"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
        />
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label>Location *</Label>
        <Input name="location" value={formData.location} onChange={handleChange} required />
      </div>

      {/* isFeatured */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          name="isFeatured"
          checked={formData.isFeatured}
          onChange={handleChange}
        />
        <Label>Mark as Featured</Label>
      </div>

      {/* Banner Image */}
      <div className="space-y-2">
        <Label>Banner Image</Label>
        <Input type="file" name="bannerImage" accept="image/*" onChange={handleFileChange} />
        {preview && (
          <img src={preview} className="w-48 mt-2 rounded-md shadow" />
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : event ? "Update Event" : "Create Event"}
        </Button>
      </div>
    </form>
  );
}
