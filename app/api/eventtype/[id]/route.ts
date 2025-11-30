import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

//get event type by id
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const {id} = await params;

    const eventType = await prisma.eventType.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
      },
    });

    if (!eventType) {
      return NextResponse.json({ error: "Event Type not found" }, { status: 404 });
    }
    return NextResponse.json({
         message:"Event type fetch successfully",
         eventType },
          { status: 200 });
    
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};

//update event type by id
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name } = body;
    const updatedEventType = await prisma.eventType.update({
      where: { id },
      data: { name },
        select: {
            id: true,
            name: true,
        },
    });
    return NextResponse.json({message:"Event type updated successfully", eventType: updatedEventType }, { status: 200 });
    } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};

//delete event type by id
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
    await prisma.eventType.delete({
      where: { id },
    });
    return NextResponse.json({ message: "Event Type deleted successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};