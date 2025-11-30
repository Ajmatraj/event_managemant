import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const users = await prisma.users.findMany({
      orderBy: { createdAt: "desc" },

      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        createdAt: true,
        roleId: true,
        avatarImageId: true,

        // 🟦 Return role name from RoleTable
        role: {
          select: {
            id: true,
            roleName: true, // <-- matches your schema exactly
          },
        },

        // 🟦 Return avatar image URL
        avatarImage: {
          select: {
            id: true,
            url: true, // <-- your Image model uses "url"
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Users fetched successfully", users },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching users:", error);

    return NextResponse.json(
      { error: "Error fetching user data" },
      { status: 500 }
    );
  }
}
