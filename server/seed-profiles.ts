import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const users = [
    { 
      username: 'Lara_Croft', 
      email: 'lara@test2.com', 
      password: 'password123',
      profile: {
        displayName: 'Lara Croft',
        bio: 'Arkeolog ve Maceracı. Önemli eserlerin peşindeyim. Antigravity projesinin en büyük destekçisiyim.',
        customStatus: '💎 Mezar Araştırıyor',
        themeColor: '#1e3a8a',
        location: 'Croft Malikanesi',
        bannerUrl: 'https://images.unsplash.com/photo-1544084944-15269ec7b5a0?q=80&w=1000'
      }
    },
    { 
      username: 'Geralt_Riv', 
      email: 'geralt@test2.com', 
      password: 'password123',
      profile: {
        displayName: 'Geralt of Rivia',
        bio: 'Canavar Avcısı. Witcher okulu mezunu. Witcher okulu mezunu olan tek kişi benim sanırım bu platformda.',
        customStatus: '⚔️ Kontrat Bekliyor',
        themeColor: '#4b5563',
        location: 'Kaer Morhen',
        bannerUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1000'
      }
    },
    { 
      username: 'Kratos_God', 
      email: 'kratos@test2.com', 
      password: 'password123',
      profile: {
        displayName: 'Kratos',
        bio: 'Savaşın Tanrısı. Geçmişin izlerini siliyorum. Oğlumla vakit geçirmeyi severim.',
        customStatus: '🪓 BOYYYY',
        themeColor: '#ef4444',
        location: 'Midgard',
        bannerUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000'
      }
    }
  ];

  const hashedPassword = await bcrypt.hash('password123', 10);

  for (const u of users) {
    console.log(`Processing: ${u.username}`);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        ...u.profile
      },
      create: {
        username: u.username,
        email: u.email,
        password: hashedPassword,
        ...u.profile
      }
    });
  }

  console.log('Database seeded successfully!');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
