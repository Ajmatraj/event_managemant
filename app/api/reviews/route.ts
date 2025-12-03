import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

/* -----------------------------------------------------------
   POST: Create review
----------------------------------------------------------- */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { event_id, rating, comment } = body;

    // Validation
    if (!event_id || !rating) {
      return NextResponse.json(
        { error: "event_id and rating are required" },
        { status: 400 }
      );
    }

    // Check event exists
    const event = await prisma.event.findUnique({
      where: { id: event_id },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

  

    // Create review
    const surveyResponse = await prisma.survey.create({
      data: {
        event_id,
        user_id: session.id as string,
        rating,
        comment: comment || null,
      },
    });

    return NextResponse.json(
      { message: "Review submitted successfully", survey: surveyResponse },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error saving review:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* -----------------------------------------------------------
   GET: Fetch reviews (supports pagination + filtering)
   Query Params:
   ?page=1&limit=10
   ?event_id=xxxxx
----------------------------------------------------------- */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;
    const event_id = searchParams.get("event_id");

    const skip = (page - 1) * limit;

    // Build filter dynamically
    const filter: any = {};
    if (event_id) filter.event_id = event_id;

    const [surveys, totalCount, avgRating] = await Promise.all([
      prisma.survey.findMany({
        where: filter,
        orderBy: { submitted_at: "desc" },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatarImage: true,
            },
          },
          event: {
            select: {
              id: true,
              title: true,
              event_type: true,
              start_date: true,
              end_date: true,
            },
          },
        },
      }),

      prisma.survey.count({ where: filter }),

      event_id
        ? prisma.survey.aggregate({
            _avg: { rating: true },
            where: { event_id },
          })
        : null,
    ]);

    return NextResponse.json(
      {
        message: "Reviews fetched successfully",
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
        averageRating: avgRating?._avg?.rating || null,
        surveys,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
