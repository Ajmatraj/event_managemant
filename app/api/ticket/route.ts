import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  console.log("🎫 [BOOK_TICKET] API called");

  try {
    const session = await getSession();
    if (!session?.id) {
      console.log("❌ Unauthorized user");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    console.log("📥 Incoming data:", body);

    const { event_id, ticket_type_id } = body;

    if (!event_id || !ticket_type_id) {
      return NextResponse.json(
        { error: "event_id and ticket_type_id are required" },
        { status: 400 }
      );
    }

    // 👉 Check event
    const event = await prisma.event.findUnique({
      where: { id: event_id },
    });

    if (!event) {
      console.log("❌ Event not found:", event_id);
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // 👉 Check ticket type
    const ticketType = await prisma.ticketType.findUnique({
      where: { id: ticket_type_id },
    });

    if (!ticketType) {
      console.log("❌ Ticket type not found:", ticket_type_id);
      return NextResponse.json({ error: "Ticket type not found" }, { status: 404 });
    }

    // 👉 Generate QR code string
    const qrCodeString = uuidv4();
    console.log("🔐 Generated QR:", qrCodeString);

    // 👉 Create the ticket
    const ticket = await prisma.ticket.create({
      data: {
        event_id,
        user_id: session.id as string,
        type_id: ticket_type_id,
        qr_code: qrCodeString,
        status: "VALID",
      },
    });

    console.log("✅ Ticket booked successfully:", ticket);
    return NextResponse.json({ message: "Ticket booked", ticket });
  } catch (error: any) {
    console.error("💥 [BOOK_TICKET] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


//get all tickets details
export async function GET(
  req: NextRequest,
  { params }: { params: { ticketId: string } }
) {
  try {
    // // ✅ (Optional) Authentication — only allow logged-in users
    const session = await getSession()
    if (!session || !session.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // ✅ Fetch user and check role
    const user = await prisma.user.findUnique({
      where: { id: session.id as string },
      include: { role: true },
    })

    if (!user || !user.role_id?.toString()) {
      return NextResponse.json(
        { error: "User role not found" },
        { status: 403 }
      )
    }

    // ✅ (Optional) restrict to ADMIN or ORGANIZER
    const allowedRoles = ["ADMIN"]

    // fetch role explicitly using role_id to avoid TypeScript relation typing issues
    const role = await prisma.role.findUnique({
      where: { id: user.role_id },
    })

    if (!role || !allowedRoles.includes(role.role_name)) {
      return NextResponse.json(
        { error: "Only ADMIN users can view categories" },
        { status: 403 }
      )
    }

    // ✅ Fetch all tickets
    const tickets = await prisma.ticket.findMany({
      include: {
        type: true,
        event: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        payment: true,
      },
      orderBy: { id: "desc" },
    })
    return NextResponse.json(
      {
        message: "Tickets fetched successfully",
        tickets,
      },
      { status: 200 }
    )
    
  } catch (error: any) {
    console.error("💥 [GET_TICKETS] Error:", error)
    return NextResponse.json(
      { error: error?.message ?? "Internal Server Error" },
      { status: 500 }
    )
  }
}
