import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/helpers/mailers"; // adjust path as needed


export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { firstname, lastname, email, inquryType, subject, message } = data;

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    // Save contact
    const newContact = await prisma.contact.create({
      data: {
        firstname,
        lastname,
        email,
        inquryType,
        subject,
        message,
      },
    });

    // 1️⃣ Send confirmation email to the user
    await sendEmail({
      email,
      emailType: "CONTACT_RESPONSE",
      extraData: {
        name: `${firstname} ${lastname}`,
        email,
        inquryType,
        subject,
        message,
      },
    });

    // 2️⃣ Send notification to admin
    await sendEmail({
      email: process.env.SMTP_USER,
      emailType: "CONTACT_NOTIFICATION",
      extraData: {
        name: `${firstname} ${lastname}`,
        email,
        inquryType,
        subject,
        message,
      },
    });

    return NextResponse.json(
      { message: "Contact inquiry submitted & emails sent", newContact },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting contact inquiry:", error);
    return NextResponse.json(
      { message: "Failed to submit contact inquiry" },
      { status: 500 }
    );
  }
}

// GET all contact inquiries
export async function GET() {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(contacts, { status: 200 });
  } catch (error) {
    console.error("Error fetching contact inquiries:", error);
    return NextResponse.json(
      { message: "Failed to fetch contact inquiries" },
      { status: 500 }
    );
  }
}
