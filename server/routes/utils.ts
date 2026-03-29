import { Router } from 'express';
import ogs from 'open-graph-scraper';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/metadata', requireAuth, async (req, res) => {
  const url = req.query.url as string;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const options = { url };
    const { result } = await ogs(options);
    
    if (!result) {
      return res.status(404).json({ error: 'Metadata not found' });
    }

    res.json({
      title: result.ogTitle || result.twitterTitle,
      description: result.ogDescription || result.twitterDescription,
      image: result.ogImage?.[0]?.url || result.twitterImage?.[0]?.url,
      siteName: result.ogSiteName,
      url: result.ogUrl || url
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch metadata' });
  }
});

export default router;
