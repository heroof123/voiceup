import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Arkadaşlık Bağlantıları Kuruluyor ---');
  
  // Find your main user (first one that's NOT a test account we created earlier)
  const testEmails = ['ahmet@test.com', 'elif@test.com', 'baran@test.com', 'zeynep@test.com', 'caner@test.com'];
  const mainUser = await prisma.user.findFirst({
    where: { NOT: { email: { in: testEmails } } },
    orderBy: { createdAt: 'asc' }
  });

  if (!mainUser) {
    console.error('HATA: Kendi ana kullanıcı hesabın bulunamadı!');
    return;
  }

  console.log(`Ana kullanıcı tespit edildi: ${mainUser.username} (${mainUser.email})`);

  // Find the test users
  const testUsers = await prisma.user.findMany({
    where: { email: { in: testEmails } }
  });

  for (const tu of testUsers) {
    // Create friendship if not exists
    const friendship = await prisma.friendship.upsert({
      where: {
        user1Id_user2Id: {
          user1Id: mainUser.id,
          user2Id: tu.id
        }
      },
      update: { status: 'ACCEPTED' },
      create: {
        user1Id: mainUser.id,
        user2Id: tu.id,
        status: 'ACCEPTED'
      }
    });
    console.log(`${tu.username} ile ${mainUser.username} artık arkadaş!`);
  }

  console.log('--- Arkadaşlık Seeding Başarıyla Tamamlandı ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
