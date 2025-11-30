import { type NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession, sanitizeUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session || !session.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔍 Fetch user with role + avatar
    const user = await prisma.user.findUnique({
      where: { id: session.id as string },
      include: {
        role: {
          select: {
            role_name: true,
          },
        },
        avatarImage: {
          select: {
            image_url: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 🧼 Remove sensitive fields (password, refresh token, etc.)
    const safeUser = sanitizeUser(user);

    // 📦 Final clean response with flattened fields
    return NextResponse.json(
      {
        user: {
          ...safeUser,
          roleName: user.role?.role_name || "USER",
          avatarUrl: user.avatarImage?.image_url || null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
