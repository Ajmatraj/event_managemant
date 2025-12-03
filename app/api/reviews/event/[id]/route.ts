import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await context.params;

    const reviews = await prisma.survey.findMany({
      where: { event_id: eventId },
      select: {
        id: true,
        event_id: true,
        user_id: true,
        user: {
          select: {
            name: true,
            email: true,
            avatarImage: true,
          },
        },
        rating: true,
        comment: true,
        submitted_at: true,
      },
    });

    return NextResponse.json({ reviews }, { status: 200 });
  } catch (error) {
    console.error("Error fetching event reviews:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
