import { PrismaClient, EventStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding started...");

  // Helper
  const hashPassword = (password: string) => hash(password, 10);

  // -----------------------------------------
  // 1) Seed Roles (RoleTable)
  // -----------------------------------------
  const adminRole = await prisma.roleTable.upsert({
    where: { roleName: "ADMIN" },
    update: {},
    create: {
      roleName: "ADMIN",
    },
  });

  const userRole = await prisma.roleTable.upsert({
    where: { roleName: "USER" },
    update: {},
    create: {
      roleName: "USER",
    },
  });

  console.log("✅ Roles created");

  // -----------------------------------------
  // 2) Seed Users
  // -----------------------------------------
  const admin = await prisma.users.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      username: "adminUser",
      password: await hashPassword("admin123"),
      phone: "9800000000",
      roleId: adminRole.id,
    },
  });

  const basicUser = await prisma.users.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      username: "normalUser",
      password: await hashPassword("user123"),
      phone: "9811111111",
      roleId: userRole.id,
    },
  });

  console.log("✅ Users created");

  // -----------------------------------------
  // 3) Seed Event Types
  // -----------------------------------------
  const concertType = await prisma.eventType.upsert({
    where: { name: "Concert" },
    update: {},
    create: {
      name: "Concert",
    },
  });

  const workshopType = await prisma.eventType.upsert({
    where: { name: "Workshop" },
    update: {},
    create: {
      name: "Workshop",
    },
  });

  console.log("✅ Event types created");

  // -----------------------------------------
  // 4) Seed Images
  // -----------------------------------------
  const bannerImage = await prisma.image.create({
    data: {
      url: "https://example.com/event-banner.jpg",
    },
  });

  const eventImage1 = await prisma.image.create({
    data: {
      url: "https://example.com/event-photo1.jpg",
    },
  });

  console.log("✅ Images created");

  // -----------------------------------------
  // 5) Seed Event
  // -----------------------------------------
  const event = await prisma.event.create({
    data: {
      title: "Nepal Music Fest 2025",
      shortSummary: "A huge Nepali music festival.",
      fullDescription:
        "An exciting music festival featuring top Nepali artists, DJs, and cultural performances.",
      date: new Date("2025-12-10T18:00:00Z"),
      location: "Kathmandu Durbar Square",
      status: EventStatus.UPCOMING,

      userId: admin.id,
      eventTypeId: concertType.id,

      bannerImageId: bannerImage.id,
      slug: "nepal-music-fest-2025",
      isFeatured: true,

      images: {
        connect: [{ id: eventImage1.id }],
      },
    },
  });

  console.log(`🎉 Event created: ${event.title}`);

  console.log("🌱 Seeding completed successfully!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error("❌ Seeding error:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
