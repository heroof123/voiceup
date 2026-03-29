import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Add Friend Request
router.post('/request', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { targetUserId } = req.body;

    // targetUserId can be an email or UID
    const targetUser = await prisma.user.findFirst({
      where: {
        OR: [
          { id: targetUserId },
          { email: targetUserId }
        ]
      }
    });

    if (!targetUser) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });

    const targetId = targetUser.id;

    if (userId === targetId) {
      return res.status(400).json({ error: 'Kendine arkadaşlık isteği gönderemezsin.' });
    }

    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: targetId },
          { user1Id: targetId, user2Id: userId }
        ]
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Zaten bir istek veya arkadaşlık var.' });
    }

    const friendship = await prisma.friendship.create({
      data: {
        user1Id: userId,
        user2Id: targetId,
        status: 'PENDING'
      }
    });

    res.json(friendship);
  } catch (error) {
    res.status(500).json({ error: 'İstek gönderilemedi' });
  }
});

// Accept Friend Request
router.patch('/accept', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { friendshipId } = req.body;

    const friendship = await prisma.friendship.findUnique({
      where: { id: friendshipId }
    });

    if (!friendship) return res.status(404).json({ error: 'İstek bulunamadı' });
    if (friendship.user2Id !== userId) return res.status(403).json({ error: 'Yetkisiz onatlama' });

    const updated = await prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: 'ACCEPTED' }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'İstek onaylanamadı' });
  }
});

// Get User's Friends
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }]
      },
      include: {
        user1: { select: { id: true, username: true, imageUrl: true, displayName: true } },
        user2: { select: { id: true, username: true, imageUrl: true, displayName: true } }
      }
    });

    res.json(friendships);
  } catch (error) {
    res.status(500).json({ error: 'Arkadaş listesi alınamadı' });
  }
});

// Reject or Remove Friend
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const friendshipId = req.params.id as string;

    const friendship = await prisma.friendship.findUnique({
      where: { id: friendshipId }
    });

    if (!friendship) return res.status(404).json({ error: 'Arkadaşlık bulunamadı' });
    if (friendship.user1Id !== userId && friendship.user2Id !== userId) {
      return res.status(403).json({ error: 'Yetkisiz silme' });
    }

    await prisma.friendship.delete({
      where: { id: friendshipId }
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'İşlem başarısız' });
  }
});

export default router;
