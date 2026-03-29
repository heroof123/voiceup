import { prisma } from './db';

async function test() {
  console.log('Testing prisma connection...');
  try {
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);
  } catch(e) {
    console.error('Connection failed in runtime:', e);
  } finally {
    await prisma.$disconnect();
  }
}

test();
