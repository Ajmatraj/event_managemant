import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

//get all event types
export async function GET(request: NextRequest) {
  try {
    // Fetch all event types
    const eventTypes = await prisma.eventType.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(
      {
        message: "Event types fetched successfully",
        eventTypes,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching event types:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

//create new event type
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { name } = body;
    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { error: "Event type name is required." },
        { status: 400 }
      );
    }
    // Check if event type already exists
    const existing = await prisma.eventType.findUnique({
      where: { name },
    }); 
    if (existing) {
        return NextResponse.json(
            { error: "Event type with this name already exists" },
            { status: 400 }
        );
    }
    // Create event type
    const newEventType = await prisma.eventType.create({
      data: {
        name,
        },
    });
    return NextResponse.json(
      {
        message: "Event type created successfully",
        eventType: newEventType,
      },
      { status: 201 }
    );
  }
    catch (error) {
    console.error("❌ Create Event Type Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}