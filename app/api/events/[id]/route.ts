import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";


// PUT /api/events/[id]
export async function PUT(
  req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;

    console.log(`📝 Updating event with ID: ${id}`);

    const formData = await req.formData();

    // Extract fields
    const title = formData.get("title") as string | null;
    const shortSummary = formData.get("shortSummary") as string | null;
    const fullDescription = formData.get("fullDescription") as string | null;
    const date = formData.get("date") as string | null;
    const location = formData.get("location") as string | null;
    const eventTypeId = formData.get("eventTypeId") as string | null;
    const isFeatured = formData.get("isFeatured") === "true";

    // File (optional)
    const bannerFile = formData.get("bannerImage") as File | null;

    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id },
    });

    if (!existingEvent) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    let bannerImageId = existingEvent.bannerImageId;

    // Upload new banner (optional)
    if (bannerFile && bannerFile.size > 0) {
      console.log("📤 Uploading updated banner image...");

      const buffer = Buffer.from(await bannerFile.arrayBuffer());
      const uploadRes = await uploadBufferToCloudinary(
        buffer,
        bannerFile.type,
        "event_banners"
      );

      if (!uploadRes?.url)
        throw new Error("Cloudinary did not return a URL.");

      // Create new image entry
      const newImage = await prisma.image.create({
        data: { url: uploadRes.url },
      });

      bannerImageId = newImage.id;
    }

    // Update event
    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        title: title ?? existingEvent.title,
        shortSummary: shortSummary ?? existingEvent.shortSummary,
        fullDescription: fullDescription ?? existingEvent.fullDescription,
        date: date ? new Date(date) : existingEvent.date,
        location: location ?? existingEvent.location,
        eventTypeId: eventTypeId ?? existingEvent.eventTypeId,
        bannerImageId,
        isFeatured,
      },
      include: {
        bannerImage: true,
        images: true,
        eventType: true,
        user: true,
      },
    });

    console.log("✅ Event updated:", updatedEvent.id);

    return NextResponse.json(
      { message: "Event updated successfully", event: updatedEvent },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("💥 [UPDATE_EVENT] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}


// GET /api/events/[id]
export async function GET(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    console.log(`🔍 Fetching event with ID: ${id}`);

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        bannerImage: true,
        images: true,
        eventType: true,
        user: true,
      },
    });

    if (!event) {
      console.warn(`⚠️ No event found with ID: ${id}`);
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    console.log(`✅ Event found: ${event.title}`);
    return NextResponse.json({ event }, { status: 200 });

  } catch (error: any) {
    console.error("💥 [GET_EVENT] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}


// DELETE /api/events/[id]
export async function DELETE(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    console.log(`🗑️ Deleting event with ID: ${id}`);

    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id },
      include: {
        bannerImage: true,
        images: true,
      },
    });

    if (!existingEvent) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // 🚮 Delete banner image entry (DB only)
    if (existingEvent.bannerImageId) {
      await prisma.image.delete({
        where: { id: existingEvent.bannerImageId },
      });
      console.log("🖼️ Banner image deleted (DB)");
    }

    // 🚮 Delete additional event images
    if (existingEvent.images.length > 0) {
      const imageIds = existingEvent.images.map((img) => img.id);

      await prisma.image.deleteMany({
        where: { id: { in: imageIds } },
      });

      console.log("🖼️ Event images deleted (DB)");
    }

    // 🚮 Delete Event
    await prisma.event.delete({
      where: { id },
    });

    console.log("✅ Event deleted successfully");

    return NextResponse.json(
      { message: "Event deleted successfully" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("💥 [DELETE_EVENT] Error:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
        details: error.message,
      },
      { status: 500 }
    );
  }
};