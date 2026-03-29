import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);
  
  const testUsers = [
    { username: 'Ahmet Arda', email: 'ahmet@test.com', imageUrl: 'https://cdn.discordapp.com/embed/avatars/0.png', bio: 'VoiceUp Pro Developer', isPremium: true, isFounder: true, themeColor: '#5865F2' },
    { username: 'Elif Su', email: 'elif@test.com', imageUrl: 'https://cdn.discordapp.com/embed/avatars/1.png', bio: 'Gamer & Streamer', isPremium: false, themeColor: '#F47FFF' },
    { username: 'Baran Yılmaz', email: 'baran@test.com', imageUrl: 'https://cdn.discordapp.com/embed/avatars/2.png', bio: 'VoiceUp Beta Tester', themeColor: '#23A559' },
    { username: 'Zeynep Kaya', email: 'zeynep@test.com', imageUrl: 'https://cdn.discordapp.com/embed/avatars/3.png', bio: 'Moderatör @VoiceUp', themeColor: '#F0B232' },
    { username: 'Caner Demir', email: 'caner@test.com', imageUrl: 'https://cdn.discordapp.com/embed/avatars/4.png', bio: 'Yeni bir VoiceUp kullanıcısı!', themeColor: '#80848E' }
  ];

  console.log('--- Test Kullanıcıları Oluşturuluyor ---');
  
  // Find current server if exists, or pick the first one
  const firstServer = await prisma.server.findFirst();
  if (!firstServer) {
    console.log('UYARI: Hiç sunucu bulunamadı. Kullanıcılar sadece DM için oluşturulabilir.');
  }

  for (const u of testUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        username: u.username,
        email: u.email,
        password,
        imageUrl: u.imageUrl,
        bio: u.bio,
        isPremium: u.isPremium || false,
        isFounder: u.isFounder || false,
        themeColor: u.themeColor,
        status: 'online'
      }
    });
    console.log(`Kullanıcı oluşturuldu: ${user.username}`);

    if (firstServer) {
       // Add user to the server if not already a member
       const isMember = await prisma.member.findFirst({
         where: { serverId: firstServer.id, profileId: user.id }
       });
       if (!isMember) {
         await prisma.member.create({
           data: {
             serverId: firstServer.id,
             profileId: user.id,
             role: 'GUEST'
           }
         });
         console.log(`${user.username} sunucuya (${firstServer.name}) eklendi.`);
       }
    }
  }

  console.log('--- İşlem Başarıyla Tamamlandı ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
