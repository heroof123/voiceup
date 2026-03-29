import express from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get user premium status
router.get('/status', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        isPremium: true,
        premiumTier: true,
        premiumExpiry: true,
        storageUsed: true,
        storageLimit: true,
        badges: true
      }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    // Check if premium expired
    const isPremiumActive = user.isPremium && 
      (!user.premiumExpiry || new Date(user.premiumExpiry) > new Date());

    res.json({
      isPremium: isPremiumActive,
      tier: user.premiumTier,
      expiry: user.premiumExpiry,
      storage: {
        used: user.storageUsed,
        limit: user.storageLimit,
        percentage: (user.storageUsed / user.storageLimit) * 100
      },
      badges: user.badges ? JSON.parse(user.badges) : []
    });
  } catch (error) {
    console.error('Premium status error:', error);
    res.status(500).json({ error: 'Failed to get premium status' });
  }
});

// Activate premium (for testing - in production this would be payment gateway)
router.post('/activate', requireAuth, async (req, res) => {
  try {
    const { tier, duration } = req.body; // tier: BASIC, PLUS, ULTIMATE; duration in months

    const storageLimit = tier === 'ULTIMATE' ? 20480 : tier === 'PLUS' ? 10240 : 5120;
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + (duration || 1));

    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        isPremium: true,
        premiumTier: tier,
        premiumExpiry: expiry,
        storageLimit
      }
    });

    res.json({ 
      message: 'Premium activated successfully',
      tier: user.premiumTier,
      expiry: user.premiumExpiry,
      storageLimit: user.storageLimit
    });
  } catch (error) {
    console.error('Premium activation error:', error);
    res.status(500).json({ error: 'Failed to activate premium' });
  }
});

// Add badge to user
router.post('/badges', requireAuth, async (req, res) => {
  try {
    const { badgeId } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const badges = user.badges ? JSON.parse(user.badges) : [];
    
    if (!badges.includes(badgeId)) {
      badges.push(badgeId);
      
      await prisma.user.update({
        where: { id: req.user!.userId },
        data: { badges: JSON.stringify(badges) }
      });
    }

    res.json({ badges });
  } catch (error) {
    console.error('Badge add error:', error);
    res.status(500).json({ error: 'Failed to add badge' });
  }
});

export default router;
