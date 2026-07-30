import { Router, Request, Response } from 'express';
import { PrismaClient } from '../../../generated/prisma';

const router = Router();
const prisma = new PrismaClient();

// ── GET /api/tn/ministries ──────────────────────────────────
router.get('/ministries', async (_req: Request, res: Response) => {
  try {
    const ministries = await prisma.ministry.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: ministries });
  } catch (error) {
    console.error('[TN] ministries error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch ministries' });
  }
});

// ── GET /api/tn/ministries/:id ──────────────────────────────
router.get('/ministries/:id', async (req: Request, res: Response) => {
  try {
    const ministry = await prisma.ministry.findUnique({
      where: { id: req.params.id as string },
      include: { schemes: { where: { status: 'ACTIVE' } } },
    });
    if (!ministry) return res.status(404).json({ success: false, message: 'Ministry not found' });
    res.json({ success: true, data: ministry });
  } catch (error) {
    console.error('[TN] ministry detail error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch ministry' });
  }
});

// ── GET /api/tn/schemes ─────────────────────────────────────
router.get('/schemes', async (req: Request, res: Response) => {
  try {
    const { ministryId, status = 'ACTIVE', category } = req.query;
    const schemes = await prisma.scheme.findMany({
      where: {
        ...(ministryId ? { ministryId: String(ministryId) } : {}),
        ...(status ? { status: String(status) as any } : {}),
        ...(category ? { category: String(category) } : {}),
      },
      include: { ministry: { select: { name: true, icon: true, color: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: schemes });
  } catch (error) {
    console.error('[TN] schemes error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch schemes' });
  }
});

// ── POST /api/tn/applications ───────────────────────────────
router.post('/applications', async (req: Request, res: Response) => {
  try {
    const { schemeId, ministryId, userId, applicantName, applicantPhone, applicantEmail, district, documents } = req.body;
    if (!schemeId || !ministryId || !userId || !applicantName || !applicantPhone) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }
    const application = await prisma.schemeApplication.create({
      data: {
        schemeId,
        ministryId,
        userId: Number(userId),
        applicantName,
        applicantPhone,
        applicantEmail,
        district,
        documents: documents || [],
        expectedCompletion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });
    res.status(201).json({ success: true, data: application, message: 'Application submitted successfully' });
  } catch (error) {
    console.error('[TN] application create error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit application' });
  }
});

// ── GET /api/tn/applications/user/:userId ───────────────────
router.get('/applications/user/:userId', async (req: Request, res: Response) => {
  try {
    const applications = await prisma.schemeApplication.findMany({
      where: { userId: Number(req.params.userId) },
      include: {
        scheme: { select: { title: true, titleTa: true } },
        ministry: { select: { name: true, icon: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });
    res.json({ success: true, data: applications });
  } catch (error) {
    console.error('[TN] user applications error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications' });
  }
});

// ── GET /api/tn/applications/:referenceNumber/track ─────────
router.get('/applications/:referenceNumber/track', async (req: Request, res: Response) => {
  try {
    const application = await prisma.schemeApplication.findUnique({
      where: { referenceNumber: req.params.referenceNumber as string },
      include: {
        scheme: { select: { title: true } },
        ministry: { select: { name: true, contactPhone: true } },
      },
    });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: application });
  } catch (error) {
    console.error('[TN] track application error:', error);
    res.status(500).json({ success: false, message: 'Failed to track application' });
  }
});

export default router;
