import { Router } from 'express';
import { PrismaClient, MemberRole } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Create category (Admin/Mod only)
router.post('/', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { serverId, name } = req.body;

    if (!serverId || !name) {
      return res.status(400).json({ error: 'Server ID and name are required' });
    }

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

    const category = await prisma.category.create({
      data: {
        name,
        serverId
      },
      include: {
        channels: true
      }
    });
    
    res.json(category);
  } catch (error) {
    console.error('Category creation error:', error);
    res.status(500).json({ error: 'Category creation failed' });
  }
});

// Delete category
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const categoryId = req.params.id;

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: { server: true }
    });

    if (!category) return res.status(404).json({ error: 'Category not found' });

    // Only server owner or admin can delete
    if (category.serverId) {
       const server = await prisma.server.findUnique({ where: { id: category.serverId } });
       if (server?.profileId !== userId) {
          const member = await prisma.member.findFirst({
            where: { serverId: category.serverId, profileId: userId }
          });
          if (member?.role !== MemberRole.ADMIN) {
            return res.status(403).json({ error: 'Unauthorized' });
          }
       }
    }

    await prisma.category.delete({ where: { id: categoryId } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;
