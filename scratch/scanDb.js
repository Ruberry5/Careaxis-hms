import { PrismaClient } from '@prisma/client';

const runTest = async (url) => {
  const prisma = new PrismaClient({
    datasources: { db: { url } },
  });
  try {
    await prisma.$connect();
    console.log(`SUCCESS: ${url.split('@')[1]}`);
    return true;
  } catch (err) {
    console.log(`FAILED: ${url.split('@')[1]} - ${err.message}`);
    return false;
  } finally {
    await prisma.$disconnect();
  }
};

const passwords = ['bPvroDmYQQ3kag6U', '[bPvroDmYQQ3kag6U]', 'Kilamidba@#0110'];
const usernames = ['postgres', 'postgres.ulsbdnrcoyvibwjddnsy'];
const host = '57.182.231.186';
const ports = ['5432', '6543'];

async function main() {
  for (const pw of passwords) {
    for (const user of usernames) {
      for (const port of ports) {
        const encodedPw = encodeURIComponent(pw);
        const url = `postgresql://${user}:${encodedPw}@${host}:${port}/postgres?sslmode=require`;
        const success = await runTest(url);
        if (success) {
            console.log("FOUND WORKING URL!");
            process.exit(0);
        }
      }
    }
  }
}

main();
