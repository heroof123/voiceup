import express from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all public themes
router.get('/', async (req, res) => {
  try {
    const { sort = 'popular', search } = req.query;

    let orderBy: any = { downloads: 'desc' };
    if (sort === 'newest') orderBy = { createdAt: 'desc' };
    if (sort === 'rating') orderBy = { rating: 'desc' };

    const themes = await prisma.theme.findMany({
      where: {
        isPublic: true,
        ...(search && {
          OR: [
            { name: { contains: search as string } },
            { description: { contains: search as string } }
          ]
        })
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            imageUrl: true,
            isPremium: true
          }
        }
      },
      orderBy
    });

    res.json(themes);
  } catch (error) {
    console.error('Themes fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch themes' });
  }
});

// Get user's created themes
router.get('/my-themes', requireAuth, async (req, res) => {
  try {
    const themes = await prisma.theme.findMany({
      where: { authorId: req.user!.userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(themes);
  } catch (error) {
    console.error('My themes fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch themes' });
  }
});

// Get user's purchased themes
router.get('/purchased', requireAuth, async (req, res) => {
  try {
    const purchases = await prisma.themePurchase.findMany({
      where: { userId: req.user!.userId },
      include: {
        theme: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                imageUrl: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(purchases.map(p => p.theme));
  } catch (error) {
    console.error('Purchased themes fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch purchased themes' });
  }
});

// Create new theme
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name, description, colors, fonts, preview, price, isPremium } = req.body;

    const theme = await prisma.theme.create({
      data: {
        name,
        description,
        colors: JSON.stringify(colors),
        fonts: fonts ? JSON.stringify(fonts) : null,
        preview,
        price: price || 0,
        isPremium: isPremium || false,
        authorId: req.user!.userId,
        isPublic: false // Needs approval
      }
    });

    res.json(theme);
  } catch (error) {
    console.error('Theme creation error:', error);
    res.status(500).json({ error: 'Failed to create theme' });
  }
});

// Update theme
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, colors, fonts, preview, price, isPremium, isPublic } = req.body;

    // Check ownership
    const theme = await prisma.theme.findUnique({ where: { id } });
    if (!theme) return res.status(404).json({ error: 'Theme not found' });
    if (theme.authorId !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updated = await prisma.theme.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(colors && { colors: JSON.stringify(colors) }),
        ...(fonts !== undefined && { fonts: fonts ? JSON.stringify(fonts) : null }),
        ...(preview !== undefined && { preview }),
        ...(price !== undefined && { price }),
        ...(isPremium !== undefined && { isPremium }),
        ...(isPublic !== undefined && { isPublic })
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Theme update error:', error);
    res.status(500).json({ error: 'Failed to update theme' });
  }
});

// Delete theme
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const theme = await prisma.theme.findUnique({ where: { id } });
    if (!theme) return res.status(404).json({ error: 'Theme not found' });
    if (theme.authorId !== req.user!.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.theme.delete({ where: { id } });
    res.json({ message: 'Theme deleted successfully' });
  } catch (error) {
    console.error('Theme deletion error:', error);
    res.status(500).json({ error: 'Failed to delete theme' });
  }
});

// Purchase theme
router.post('/:id/purchase', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const theme = await prisma.theme.findUnique({ where: { id } });
    if (!theme) return res.status(404).json({ error: 'Theme not found' });

    // Check if already purchased
    const existing = await prisma.themePurchase.findUnique({
      where: {
        userId_themeId: {
          userId: req.user!.userId,
          themeId: id
        }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Theme already purchased' });
    }

    // Check if premium required
    if (theme.isPremium) {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId }
      });
      if (!user?.isPremium) {
        return res.status(403).json({ error: 'Premium subscription required' });
      }
    }

    // Create purchase (in production, integrate payment gateway here)
    const purchase = await prisma.themePurchase.create({
      data: {
        userId: req.user!.userId,
        themeId: id,
        price: theme.price
      }
    });

    // Increment download count
    await prisma.theme.update({
      where: { id },
      data: { downloads: { increment: 1 } }
    });

    res.json({ message: 'Theme purchased successfully', purchase });
  } catch (error) {
    console.error('Theme purchase error:', error);
    res.status(500).json({ error: 'Failed to purchase theme' });
  }
});

// Rate theme
router.post('/:id/rate', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const theme = await prisma.theme.findUnique({ where: { id } });
    if (!theme) return res.status(404).json({ error: 'Theme not found' });

    // Simple rating update (in production, store individual ratings)
    const newRating = theme.rating === 0 ? rating : (theme.rating + rating) / 2;

    await prisma.theme.update({
      where: { id },
      data: { rating: newRating }
    });

    res.json({ message: 'Rating submitted', rating: newRating });
  } catch (error) {
    console.error('Theme rating error:', error);
    res.status(500).json({ error: 'Failed to rate theme' });
  }
});

export default router;
