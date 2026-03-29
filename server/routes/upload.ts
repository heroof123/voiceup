import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { requireAuth } from '../middleware/auth';
import { prisma } from '../db';
import fs from 'fs';

const router = Router();

// Ensure upload directory exists
const uploadPath = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter (Optional, but good practice)
const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/') || file.mimetype.startsWith('application/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({ 
    storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

router.post('/', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const userId = (req as any).user.userId;
    const fileSizeMB = req.file.size / (1024 * 1024);

    // Get user storage info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { storageUsed: true, storageLimit: true, isPremium: true }
    });

    if (!user) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'User not found' });
    }

    // Check storage limit
    if (user.storageUsed + fileSizeMB > user.storageLimit) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(413).json({ 
        error: 'Storage limit exceeded',
        used: user.storageUsed,
        limit: user.storageLimit,
        isPremium: user.isPremium
      });
    }

    // Update storage used
    await prisma.user.update({
      where: { id: userId },
      data: { storageUsed: { increment: fileSizeMB } }
    });

    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ 
      fileUrl,
      storage: {
        used: user.storageUsed + fileSizeMB,
        limit: user.storageLimit
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Upload failed' });
  }
});

export default router;
