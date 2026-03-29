import * as dotenv from 'dotenv';
dotenv.config();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('=== Test Verileri Oluşturuluyor ===');
  
  // 1. Ana kullanıcıyı bul
  const mainUser = await prisma.user.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!mainUser) {
    console.log('HATA: Hiç kayıtlı kullanıcı yok. Lütfen uygulamadan önce bir hesap oluşturun.');
    return;
  }

  console.log(`Ana Kullanıcı Bulundu: ${mainUser.username} (${mainUser.email})`);

  // 2. 3 Adet Sahte Kullanıcı Oluştur
  const password = await bcrypt.hash('123456', 10);
  
  const fakeUsersData = [
    { username: 'Lara', email: 'lara@test.com', password, displayName: 'Lara Croft', customStatus: 'Mezarlıkta takılıyor', bio: 'Macera arayan usta kaşif.' },
    { username: 'Geralt', email: 'geralt@test.com', password, displayName: 'Rivialı Geralt', customStatus: 'Canavar avında', bio: 'Hmm. Rüzgar uluyor.' },
    { username: 'Kratos', email: 'kratos@test.com', password, displayName: 'Kratos', customStatus: 'BOY!', bio: 'Savaş Tanrısı.' }
  ];

  const fakeUsers = [];
  for (const data of fakeUsersData) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (!existing) {
       fakeUsers.push(await prisma.user.create({ data }));
       console.log(`Kullanıcı Oluşturuldu: ${data.username} (Şifre: 123456)`);
    } else {
       fakeUsers.push(existing);
       console.log(`Kullanıcı Hazır: ${existing.username}`);
    }
  }

  // 3. Ortak Bir Sunucu (Oda) Kur
  const serverName = 'Macera Odası';
  let server = await prisma.server.findFirst({ where: { name: serverName } });
  
  if (!server) {
    server = await prisma.server.create({
      data: {
        name: serverName,
        inviteCode: uuidv4(),
        profileId: mainUser.id,
        channels: {
          create: [
            { name: 'general', type: 'TEXT', profileId: mainUser.id },
            { name: 'gizli-sorular', type: 'TEXT', profileId: mainUser.id },
            { name: 'Sesli Sohbet', type: 'VOICE', profileId: mainUser.id }
          ]
        },
        members: {
          create: [
            { profileId: mainUser.id, role: 'ADMIN' },
            ...fakeUsers.map(u => ({ profileId: u.id, role: 'GUEST' as any }))
          ]
        }
      }
    });
    console.log(`\nSunucu (Oda) Kuruldu: ${server.name}`);
    console.log(`Odaya 1 Admin (${mainUser.username}) ve 3 Üye eklendi.`);
  } else {
    console.log(`Sunucu zaten mevcut: ${server.name}`);
  }

  console.log('\n=== İşlem Başarılı ===');
  console.log('Google Chrome / Edge tarayıcısından http://localhost:5173 adresine giderek sahte hesaplarla giriş yapabilir ve kendi ana hesabınıza mesaj gönderebilirsiniz!');
  console.log('Sahte Hesaplar:');
  console.log('1. lara@test.com / 123456');
  console.log('2. geralt@test.com / 123456');
  console.log('3. kratos@test.com / 123456');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => {
  prisma.$disconnect();
});
