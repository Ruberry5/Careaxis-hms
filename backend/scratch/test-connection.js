import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  try {
    console.log("Attempting to connect to database...");
    const userCount = await prisma.user.count();
    console.log(`Connection successful! Found ${userCount} users.`);
  } catch (error) {
    console.error("Database connection failed:");
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
