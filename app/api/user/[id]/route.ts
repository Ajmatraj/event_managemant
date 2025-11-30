import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";

// ✅ UPDATE user by ID
export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const formData = await req.formData();

    const email = formData.get("email") as string | null;
    const username = formData.get("username") as string | null;
    const phone = formData.get("phone") as string | null;
    const role_id = formData.get("roleid") as string | null;

    const avatarFile = formData.get("avatar") as File | null;

    // Check user
    const existingUser = await prisma.users.findUnique({
      where: { id },
      include: { avatarImage: true },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Duplicate email check
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.users.findUnique({ where: { email } });
      if (emailExists) {
        return NextResponse.json(
          { error: "Email already in use" },
          { status: 400 }
        );
      }
    }

    let avatarImageId = existingUser.avatarImageId;

    // -------------------------------
    // ⭐ HANDLE AVATAR IMAGE UPLOAD
    // -------------------------------
    if (avatarFile) {
      if (!avatarFile.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Avatar must be an image" },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await avatarFile.arrayBuffer());

      const upload = await uploadBufferToCloudinary(
        buffer,
        avatarFile.type,
        "user_avatars"
      );

      if (!upload?.url) {
        throw new Error("Cloudinary upload failed");
      }

      // If avatar exists -> update image record
      if (existingUser.avatarImageId) {
        const updated = await prisma.image.update({
          where: { id: existingUser.avatarImageId },
          data: {
            url: upload.url, // <-- correct Prisma field
          },
        });

        avatarImageId = updated.id;
      } else {
        // Create new image record
        const newImage = await prisma.image.create({
          data: {
            url: upload.url,
          },
        });

        avatarImageId = newImage.id;
      }
    }

    // -------------------------------
    // ⭐ UPDATE USER
    // -------------------------------
    const updatedUser = await prisma.users.update({
      where: { id },
      data: {
        email: email ?? existingUser.email,
        username: username ?? existingUser.username,
        phone: phone ?? existingUser.phone,
        roleId: role_id ?? existingUser.roleId,
        avatarImageId,
      },
      include: {
        role: true,
        avatarImage: true,
      },
    });

    return NextResponse.json(
      {
        message: "User updated successfully",
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ UPDATE USER ERROR:", error);

    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}


// ✅ GET user by ID
export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const user = await prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        createdAt: true,

        // ⭐ Correct field name is "url"
        avatarImage: {
          select: {
            id: true,
            url: true,
          },
        },

        role: {
          select: {
            id: true,
            roleName: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("❌ Error fetching user:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

