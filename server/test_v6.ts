import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  console.log('Testing v6 connection...');
  try {
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);
  } catch (e) {
    console.error('v6 connection failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
