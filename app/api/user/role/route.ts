import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    // Validate session
    const session = await getSession();

    if (!session?.id) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 401 }
      );
    }

    // 🔹 Fetch user with role (CORRECTED: prisma.users)
    const currentUser = await prisma.users.findUnique({
      where: { id: session.id },
      include: {
        role: true,
      },
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Your prisma field is `roleName`, NOT `role_name`
    if (currentUser.role.roleName !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied. Only Admin can view all roles." },
        { status: 403 }
      );
    }

    // 🔹 Fetch all roles (your model is RoleTable)
    const roles = await prisma.roleTable.findMany({
      select: {
        id: true,
        roleName: true,
      },
    });

    return NextResponse.json(
      { message: "Roles fetched successfully", roles },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ Error fetching roles:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
