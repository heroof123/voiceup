import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- TÜM Kullanıcılara Arkadaşlık Bağlantıları Kuruluyor ---');
  
  const testEmails = ['ahmet@test.com', 'elif@test.com', 'baran@test.com', 'zeynep@test.com', 'caner@test.com'];
  
  // Find ALL non-test users
  const mainUsers = await prisma.user.findMany({
    where: { NOT: { email: { in: testEmails } } }
  });

  const testUsers = await prisma.user.findMany({
    where: { email: { in: testEmails } }
  });

  console.log(`Tespit edilen ana kullanıcı sayısı: ${mainUsers.length}`);

  for (const mu of mainUsers) {
    for (const tu of testUsers) {
      if (mu.id === tu.id) continue;
      
      await prisma.friendship.upsert({
        where: {
          user1Id_user2Id: {
            user1Id: mu.id,
            user2Id: tu.id
          }
        },
        update: { status: 'ACCEPTED' },
        create: {
          user1Id: mu.id,
          user2Id: tu.id,
          status: 'ACCEPTED'
        }
      });
    }
    console.log(`${mu.username} (${mu.email}) için 5 arkadaş eklendi.`);
  }

  console.log('--- İşlem Başarıyla Tamamlandı! Artık tüm hesaplarda görünmeliler. ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
