import { Router } from 'express';
import { PrismaClient, MemberRole, ChannelType } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Create channel (Admin/Mod only)
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { serverId, name, type, categoryId } = req.body;
    
    // Check permissions
    const member = await prisma.member.findFirst({
      where: { serverId, profileId: userId }
    });

    if (!member || (member.role !== MemberRole.ADMIN && member.role !== MemberRole.MODERATOR)) {
      const server = await prisma.server.findUnique({ where: { id: serverId } });
      if (server?.profileId !== userId) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
    }

    const channel = await prisma.channel.create({
      data: {
        name,
        type: type as ChannelType || ChannelType.TEXT,
        serverId,
        categoryId: categoryId || null,
        profileId: userId
      }
    });
    
    res.json(channel);
  } catch (error) {
    res.status(500).json({ error: 'Channel creation failed' });
  }
});

// Get channels for server
router.get('/:serverId', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const serverId = req.params.serverId as string;

    // Verify membership
    const member = await prisma.member.findFirst({
      where: { serverId, profileId: userId }
    });
    if (!member) return res.status(403).json({ error: 'Not a member' });

    const channels = await prisma.channel.findMany({
      where: { serverId },
      orderBy: { createdAt: 'asc' }
    });
    res.json(channels);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
});

// Delete channel
router.delete('/:channelId', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const channelId = req.params.channelId as string;

    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: { server: true }
    });

    if (!channel) return res.status(404).json({ error: 'Kanal bulunamadı' });

    // Check permissions (User must be channel creator or server owner)
    // Actually, only Admin, Mod, or server owner should delete. Let's simply check if user is server owner.
    if (channel.server.profileId !== userId) {
      return res.status(403).json({ error: 'Yetkiniz yok' });
    }

    await prisma.channel.delete({
      where: { id: channelId }
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Kanal silinemedi' });
  }
});

// Export channel data
router.get('/:channelId/export', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const channelId = req.params.channelId as string;

    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: { server: true }
    });

    if (!channel) return res.status(404).json({ error: 'Kanal bulunamadı' });

    // Fetch all messages
    const messages = await prisma.message.findMany({
      where: { channelId },
      include: { member: { include: { profile: true } } },
      orderBy: { createdAt: 'asc' }
    });

    // Format text
    let exportText = `============= [${channel.server.name}] #${channel.name} Sohbet Geçmişi =============\n\n`;
    
    messages.forEach((msg: any) => {
      exportText += `[${msg.createdAt.toLocaleString()}] ${msg.member.profile.username}: ${msg.content}\n`;
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${channel.name}_history.txt"`);
    res.send(exportText);
  } catch (error) {
    res.status(500).json({ error: 'Dışa aktarma başarısız' });
  }
});

// Update channel (name, type, categoryId)
router.patch('/:channelId', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const channelId = req.params.channelId;
    const { name, type, categoryId } = req.body;

    const channel = await prisma.channel.findUnique({
      where: { id: channelId as string }
    });

    if (!channel) return res.status(404).json({ error: 'Kanal bulunamadı' });
    
    // Check if user is server owner 
    const server = await prisma.server.findUnique({ where: { id: channel.serverId } });
    if (server?.profileId !== userId) {
      return res.status(403).json({ error: 'Yetkiniz yok' });
    }

    const updatedChannel = await prisma.channel.update({
      where: { id: channelId as string },
      data: { 
        name: name as string, 
        type: type as ChannelType || undefined, 
        categoryId: (categoryId as string) || null 
      }
    });

    res.json(updatedChannel);
  } catch (error) {
    res.status(500).json({ error: 'Kanal güncellenemedi' });
  }
});

export default router;
