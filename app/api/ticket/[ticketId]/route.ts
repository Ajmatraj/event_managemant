import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { ticketId: string } }
) {
  const { ticketId } = params;

  try {
    if (!ticketId) {
      return NextResponse.json(
        { error: "Ticket ID is required" },
        { status: 400 }
      );
    }

    // 👉 Fetch Ticket with relations
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        type: true, // Ticket Type (name, price)
        event: true, // Event info
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        payment: true, // If payment exists
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    return NextResponse.json({ ticket });
  } catch (error: any) {
    console.error("💥 [GET_TICKET] Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


//update ticket status to  canceled or used can be done here in future

export async function PATCH(
  req: NextRequest,
  { params }: { params: { ticketId: string } }
) {
  const { ticketId } = params;

  try {
    if (!ticketId) {
      return NextResponse.json(
        { error: "Ticket ID is required" },
        { status: 400 }
      );
    }
    
    const { status } = await req.json();

    if (!status || !["CANCELED", "USED", "VALID", "EXPIRED"].includes(status)) {
      return NextResponse.json(
        { error: "Valid status is required (CANCELED, USED, VALID)" },
        { status: 400 }
      );
    }

    //👉 Update Ticket Statuss
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { status },
    });
  
    console.log("🎫Ticket updated:", updatedTicket);
    return NextResponse.json({ ticket: updatedTicket },
      { status: 200 }
    );

  } catch (error) {
    console.error("💥 [UPDATE_TICKET] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

//delete ticket 
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ ticketId: string }> }
) {
  const { ticketId } = await context.params;

  try {
    if (!ticketId) {
      return NextResponse.json(
        { error: "Ticket ID is required" },
        { status: 400 }
      );
    }

    // Delete payment linked to ticket
    await prisma.payment.deleteMany({
      where: { ticket_id: ticketId }
    });

    // Delete ticket
    const deletedTicket = await prisma.ticket.delete({
      where: { id: ticketId },
    });

    console.log("🗑️ Ticket deleted:", deletedTicket);

    return NextResponse.json(
      { message: "Ticket deleted successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("💥 [DELETE_TICKET] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}


