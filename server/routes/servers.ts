import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const prisma = new PrismaClient();

// Get servers user is a member of
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const servers = await prisma.server.findMany({
      where: { members: { some: { profileId: userId } } },
      include: { 
        channels: true, 
        members: { include: { profile: true } },
        categories: { include: { channels: true } }
      }
    });
    res.json(servers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch servers' });
  }
});

// Get all public servers for discovery
router.get('/discover', requireAuth, async (req, res) => {
  try {
    const servers = await prisma.server.findMany({
      include: {
        _count: { select: { members: true } },
        profile: { select: { username: true } }
      },
      orderBy: { members: { _count: 'desc' } },
      take: 50
    });
    res.json(servers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch public servers' });
  }
});

// Create server
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { name, imageUrl } = req.body;
    
    // Create server, create admin member, and general channel
    const server = await prisma.server.create({
      data: {
        name,
        imageUrl,
        inviteCode: uuidv4(),
        profileId: userId,
        channels: {
          create: [{ name: 'general', profileId: userId }]
        },
        members: {
          create: [{ profileId: userId, role: 'ADMIN' }]
        }
      }
    });

    res.json(server);
  } catch (error) {
    res.status(500).json({ error: 'Server creation failed' });
  }
});

// Join server
router.post('/join/:inviteCode', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const inviteCode = req.params.inviteCode as string;

    const existingServer = await prisma.server.findUnique({
      where: { inviteCode },
      include: { members: { include: { profile: true } }, channels: true }
    });

    if (!existingServer) return res.status(404).json({ error: 'Server not found' });
    
    const isAlreadyMember = existingServer.members.some((m: any) => m.profileId === userId);
    if (isAlreadyMember) return res.json(existingServer);

    const server = await prisma.server.update({
      where: { inviteCode },
      data: {
        members: {
          create: [{ profileId: userId, role: 'GUEST' }]
        }
      }
    });
    
    res.json(server);
  } catch (error) {
    res.status(500).json({ error: 'Failed to join server' });
  }
});

// Leave or delete server
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const serverId = req.params.id as string;

    const server = await prisma.server.findUnique({
      where: { id: serverId },
      include: { members: true }
    });

    if (!server) return res.status(404).json({ error: 'Server not found' });

    // If owner, delete entire server
    if (server.profileId === userId) {
      await prisma.server.delete({ where: { id: serverId } });
      return res.json({ message: 'Server deleted' });
    }

    // If just a member, delete member record (leave server)
    const members = (server as any).members;
    const member = members.find((m: any) => m.profileId === userId);
    if (!member) return res.status(400).json({ error: 'Not a member' });

    await prisma.member.delete({ where: { id: member.id } });
    res.json({ message: 'Left server' });
    
  } catch (error) {
    res.status(500).json({ error: 'Action failed' });
  }
});

// Update server (name, icon)
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const serverId = req.params.id;
    const { name, imageUrl } = req.body;

    const server = await prisma.server.findUnique({
      where: { id: serverId }
    });

    if (!server) return res.status(404).json({ error: 'Server not found' });
    if (server.profileId !== userId) return res.status(403).json({ error: 'Unauthorized' });

    const updatedServer = await prisma.server.update({
      where: { id: serverId },
      data: { name: name as string, imageUrl: imageUrl as string },
      include: {
        channels: true,
        members: { include: { profile: true } },
        categories: { include: { channels: true } }
      }
    });

    res.json(updatedServer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update server' });
  }
});

export default router;
