import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.get('/:otherUserId', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const otherUserId = req.params.otherUserId as string;
    
    const messages = await prisma.directMessage.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        sender: { select: { id: true, username: true, imageUrl: true } },
        receiver: { select: { id: true, username: true, imageUrl: true } },
        reactions: true
      }
    });

    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch direct messages' });
  }
});

// Edit a DM
router.patch('/:messageId', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const messageId = req.params.messageId as string;
    const { content } = req.body;

    const message = await prisma.directMessage.findUnique({ where: { id: messageId } });
    if (!message) return res.status(404).json({ error: 'Message not found' });
    if (message.senderId !== userId) return res.status(403).json({ error: 'Forbidden' });

    const updated = await prisma.directMessage.update({
      where: { id: messageId },
      data: { content, edited: true },
      include: {
        sender: { select: { id: true, username: true, imageUrl: true } },
        reactions: true
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to edit message' });
  }
});

// Delete a DM
router.delete('/:messageId', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const messageId = req.params.messageId as string;

    const message = await prisma.directMessage.findUnique({ where: { id: messageId } });
    if (!message) return res.status(404).json({ error: 'Message not found' });
    if (message.senderId !== userId) return res.status(403).json({ error: 'Forbidden' });

    await prisma.directMessage.delete({ where: { id: messageId } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// Toggle reaction on a DM
router.post('/:messageId/reactions', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const messageId = req.params.messageId as string;
    const { emoji } = req.body;

    const existing = await prisma.dMReaction.findUnique({
      where: { userId_messageId_emoji: { userId, messageId, emoji } }
    });

    if (existing) {
      await prisma.dMReaction.delete({ where: { id: existing.id } });
    } else {
      await prisma.dMReaction.create({ data: { userId, messageId, emoji } });
    }

    const reactions = await prisma.dMReaction.findMany({ where: { messageId } });
    res.json(reactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle reaction' });
  }
});

router.get('/:otherUserId/export', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const otherUserId = req.params.otherUserId as string;

    const otherUser = await prisma.user.findUnique({ where: { id: otherUserId } });
    if (!otherUser) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });

    const messages = await prisma.directMessage.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: userId }
        ]
      },
      orderBy: { createdAt: 'asc' },
      include: { sender: true }
    });

    let exportText = `============= @${otherUser.username} ile Sohbet Geçmişi =============\n\n`;
    messages.forEach((msg: any) => {
      exportText += `[${msg.createdAt.toLocaleString()}] ${msg.sender.username}: ${msg.content}\n`;
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${otherUser.username}_dm_history.txt"`);
    res.send(exportText);
  } catch (error) {
    res.status(500).json({ error: 'Dışa aktarma başarısız' });
  }
});

export default router;
