import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ⬇️ Next.js requires await here
    const { id } = await context.params;

    // 1️⃣ Get event end date
    const event = await prisma.event.findUnique({
      where: { id },
      select: { end_date: true },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found" },
        { status: 404 }
      );
    }

    const now = new Date();

    // 2️⃣ Auto-expire tickets if event already ended
    if (event.end_date < now) {
      await prisma.ticket.updateMany({
        where: {
          event_id: id,
          status: { not: "EXPIRED" },
        },
        data: { status: "EXPIRED" },
      });
    }

    // 3️⃣ Fetch all tickets (now updated)
    const bookedTickets = await prisma.ticket.findMany({
      where: { event_id: id },
      include: {
        user: true,
        event: true,
        type: true,
        payment: true,
      },
    });

    return NextResponse.json(bookedTickets, { status: 200 });

  } catch (error) {
    console.error("Error fetching booked tickets:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
