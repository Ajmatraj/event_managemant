import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();

    // new roleId coming from FE
    const { roleId } = body;

    if (!roleId) {
      return NextResponse.json(
        { error: "roleId is required" },
        { status: 400 }
      );
    }

    // 🔹 Verify session
    const session = await getSession();
    if (!session || !session.id) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 401 }
      );
    }

    // 🔹 Check current user's role
    const currentUser = await prisma.users.findUnique({
      where: { id: session.id },
      include: { role: true },
    });

    if (!currentUser || currentUser.role.roleName !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied. Only ADMIN can change roles." },
        { status: 403 }
      );
    }

    // 🔹 Ensure target user exists
    const targetUser = await prisma.users.findUnique({
      where: { id },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // 🔹 Validate the role exists
    const newRole = await prisma.roleTable.findUnique({
      where: { id: roleId },
    });

    if (!newRole) {
      return NextResponse.json(
        { error: "Invalid roleId. Role does not exist." },
        { status: 400 }
      );
    }

    // 🔹 Update user's role
    const updatedUser = await prisma.users.update({
      where: { id },
      data: { roleId: roleId },
      select: {
        id: true,
        username: true,
        email: true,
        role: {
          select: {
            id: true,
            roleName: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: `User role updated successfully to ${newRole.roleName}`,
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ Error updating user role:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
