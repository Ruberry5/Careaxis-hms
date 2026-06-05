import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testConnection() {
  try {
    await prisma.$connect();
    console.log('Database connection successful!');
    const usersCount = await prisma.user.count();
    console.log(`Current user count: ${usersCount}`);
  } catch (error) {
    console.error('Database connection failed:');
    console.error(error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
