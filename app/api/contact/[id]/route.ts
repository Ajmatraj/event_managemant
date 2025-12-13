import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: "Contact ID is required" }, { status: 400 });
    }

    const contact = await prisma.contact.findUnique({ where: { id } });

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    return NextResponse.json(contact, { status: 200 });
  } catch (error) {
    console.error("GET Contact Error:", error);
    return NextResponse.json({ error: "Failed to fetch contact" }, { status: 500 });
  }
}

// ==============================
// UPDATE CONTACT READ STATUS
// ==============================
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { isRead } = await req.json();

    if (typeof isRead !== "boolean") {
      return NextResponse.json({ error: "Invalid isRead value" }, { status: 400 });
    }

    const updated = await prisma.contact.update({
      where: { id },
      data: { isRead },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PATCH Contact Error:", error);
    return NextResponse.json({ error: "Failed to update contact" }, { status: 500 });
  }
}

// ==============================
// DELETE CONTACT
// ==============================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const deleted = await prisma.contact.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Contact deleted successfully", deleted },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE Contact Error:", error);
    return NextResponse.json({ error: "Failed to delete contact" }, { status: 500 });
  }
}
