import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';
import multer from 'multer';

const router = Router();
const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: 'public/uploads',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

router.get('/me', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Omit password
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

router.patch('/me/avatar', requireAuth, upload.single('avatar'), async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
    // Convert backslashes to forward slashes for URLs
    const imageUrl = `/uploads/${req.file.filename}`.replace(/\\/g, '/');
    const user = await prisma.user.update({
      where: { id: userId },
      data: { imageUrl }
    });
    res.json({ imageUrl: user.imageUrl });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update avatar' });
  }
});

router.patch('/me', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { displayName, bio, customStatus, status, themeColor, bannerUrl, location, socialLinks, privacyLevel, steamUrl, spotifyUrl } = req.body;
    
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        displayName,
        bio,
        customStatus,
        status,
        themeColor,
        bannerUrl,
        location,
        socialLinks,
        privacyLevel,
        steamUrl,
        spotifyUrl
      }
    });
    
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get arbitrary user profile with privacy checks
router.get('/:id/profile', requireAuth, async (req, res) => {
  try {
    const requesterId = (req as any).user.userId as string;
    const targetUserId = req.params.id as string;

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId }
    });

    if (!targetUser) return res.status(404).json({ error: 'User not found' });

    const isSelf = requesterId === targetUserId;
    
    // Check friendship status
    let isFriend = false;
    if (!isSelf) {
      const friendship = await prisma.friendship.findFirst({
        where: {
          AND: [
            { OR: [{ user1Id: requesterId, user2Id: targetUserId }, { user1Id: targetUserId, user2Id: requesterId }] },
            { status: 'ACCEPTED' }
          ]
        }
      });
      isFriend = !!friendship;
    }

    // Strip sensitive / private fields if needed
    const { password, email, ...safeUser } = targetUser;

    if (!isSelf && !isFriend && targetUser.privacyLevel === 'FRIENDS_ONLY') {
      // Return stripped down version
      return res.json({
        id: safeUser.id,
        username: safeUser.username,
        imageUrl: safeUser.imageUrl,
        displayName: safeUser.displayName,
        isPrivate: true
      });
    }

    // Return full public safe profile
    res.json({ ...safeUser, isPrivate: false });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

export default router;
