import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { v4 as uuidv4 } from "uuid";
import slugify from "slugify";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    console.log("📦 FormData keys:", Array.from(formData.keys()));

    // Extract fields
    const title = formData.get("title") as string | null;
    const shortSummary = formData.get("shortSummary") as string | null;
    const fullDescription = formData.get("fullDescription") as string | null;
    const date = formData.get("date") as string | null;
    const location = formData.get("location") as string | null;
    const eventTypeId = formData.get("eventTypeId") as string | null;
    const userId = formData.get("userId") as string | null;
    const isFeatured = formData.get("isFeatured") === "true";

    // Files
    const bannerFile = formData.get("bannerImage") as File | null;

    // Validation
    if (!title || !shortSummary || !fullDescription || !date || !location || !eventTypeId || !userId) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    console.log("📝 Event Data:", {
      title,
      shortSummary,
      fullDescription,
      date,
      location,
      eventTypeId,
      userId,
      isFeatured
    });

    let bannerImageId: string | undefined;

    // Upload banner image if provided
    if (bannerFile) {
      console.log("📤 Uploading banner image...");
      const buffer = Buffer.from(await bannerFile.arrayBuffer());
      const uploadRes = await uploadBufferToCloudinary(buffer, bannerFile.type, "event_banners");

      if (!uploadRes?.url) throw new Error("Cloudinary did not return a URL.");

      const bannerImg = await prisma.image.create({
        data: {
          url: uploadRes.url,
        },
      });

      console.log("🖼️ Banner Image Created:", bannerImg.id);
      bannerImageId = bannerImg.id;
    }

    // Auto create slug
    const slug = slugify(`${title}-${uuidv4()}`, { lower: true });

    // Create Event
    console.log("🧱 Creating event...");
    const newEvent = await prisma.event.create({
      data: {
        title,
        shortSummary,
        fullDescription,
        date: new Date(date),
        location,
        eventTypeId,
        userId,
        bannerImageId,
        isFeatured,
        slug,
      },
      include: {
        bannerImage: true,
        eventType: true,
        user: true,
        images: true,
      },
    });

    return NextResponse.json(
      { message: "Event created successfully", event: newEvent },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("💥 Error creating event:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
        details: error.message,
      },
      { status: 500 }
    );
  }
};


//get all events details.
// ✅ GET ALL EVENTS
export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { createdAt: "desc" }, // newest first (optional but useful)
      include: {
        bannerImage: true,  // { id, url }
        eventType: true,     // { id, name }
        user: true,          // event creator
        images: true,        // gallery images
      },
    });

    return NextResponse.json(
      {
        message: "Events fetched successfully",
        count: events.length,
        events,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ [GET_EVENTS] Error:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
        details: error.message,
      },
      { status: 500 }
    );
  }
}