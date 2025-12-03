import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: reviewId } = await context.params;

    const session = await getSession();
    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { rating, comment } = body;

    if (!rating || !comment) {
      return NextResponse.json(
        { error: "Rating & comment required" },
        { status: 400 }
      );
    }

    const existing = await prisma.survey.findUnique({
      where: { id: reviewId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Review not found" },
        { status: 404 }
      );
    }

    if (existing.user_id !== session.id) {
      return NextResponse.json(
        { error: "You are not allowed to update this review" },
        { status: 403 }
      );
    }

    const updatedReview = await prisma.survey.update({
      where: { id: reviewId },
      data: {
        rating,
        comment,
      },
    });

    return NextResponse.json(
      {
        message: "Review updated successfully",
        review: updatedReview,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating review:", error);
    return NextResponse.json(
      { error: "Failed to update review" },
      { status: 500 }
    );
  }
}


//delete review by id
export async function DELETE(
  request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: reviewId } = await context.params;
    const session = await getSession();
    if (!session?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const existing = await prisma.survey.findUnique({
      where: { id: reviewId },
    }); 
    if (!existing) {
        return NextResponse.json(
            { error: "Review not found" },
            { status: 404 }
        );
    }
    if (existing.user_id !== session.id) {
        return NextResponse.json(
            { error: "You are not allowed to delete this review" },
            { status: 403 }
        );
    }
    await prisma.survey.delete({
      where: { id: reviewId },
    });
    return NextResponse.json(
      { message: "Review deleted successfully" },
      { status: 200 }
    );
  }
    catch (error) {
    console.error("Error deleting review:", error);
    return NextResponse.json(
      { error: "Failed to delete review" },
      { status: 500 }
    );
  }
}
