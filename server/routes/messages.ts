import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get messages for a channel
router.get('/:channelId', requireAuth, async (req: any, res: any) => {
  try {
    const channelId = req.params.channelId as string;
    const messages = await prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        member: { include: { profile: true } },
        reactions: true
      }
    });
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Edit a message
router.patch('/:messageId', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const messageId = req.params.messageId as string;
    const { content } = req.body;

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { member: true }
    });

    if (!message) return res.status(404).json({ error: 'Message not found' });
    if (message.member.profileId !== userId) return res.status(403).json({ error: 'Forbidden' });

    const updated = await prisma.message.update({
      where: { id: messageId },
      data: { content, edited: true },
      include: { member: { include: { profile: true } }, reactions: true }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to edit message' });
  }
});

// Delete a message
router.delete('/:messageId', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const messageId = req.params.messageId as string;

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { member: true, channel: { include: { server: true } } }
    });

    if (!message) return res.status(404).json({ error: 'Message not found' });

    const isOwner = message.member.profileId === userId;
    const serverMember = await prisma.member.findFirst({
      where: { serverId: message.channel.serverId, profileId: userId }
    });
    const isAdmin = serverMember?.role === 'ADMIN' || serverMember?.role === 'MODERATOR';

    if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Forbidden' });

    await prisma.message.delete({ where: { id: messageId } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// Toggle reaction on a message
router.post('/:messageId/reactions', requireAuth, async (req: any, res: any) => {
  try {
    const userId = req.user.userId as string;
    const messageId = req.params.messageId as string;
    const { emoji } = req.body;

    const existing = await prisma.messageReaction.findUnique({
      where: { userId_messageId_emoji: { userId, messageId, emoji } }
    });

    if (existing) {
      await prisma.messageReaction.delete({ where: { id: existing.id } });
    } else {
      await prisma.messageReaction.create({ data: { userId, messageId, emoji } });
    }

    const reactions = await prisma.messageReaction.findMany({ where: { messageId } });
    res.json(reactions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle reaction' });
  }
});

export default router;
