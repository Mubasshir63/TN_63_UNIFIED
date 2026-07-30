import { Router, Request, Response } from 'express';
import { PrismaClient } from '../../../generated/prisma';

const router = Router();
const prisma = new PrismaClient();

// ── GET /api/tn/agriculture/market-prices ──────────────────
router.get('/market-prices', async (req: Request, res: Response) => {
  try {
    const { commodity, district } = req.query;
    const prices = await prisma.marketPrice.findMany({
      where: {
        ...(commodity ? { commodity: { contains: String(commodity), mode: 'insensitive' } } : {}),
        ...(district ? { district: String(district) } : {}),
      },
      orderBy: { date: 'desc' },
      take: 100,
    });
    res.json({ success: true, data: prices });
  } catch (error) {
    console.error('[TN Agri] market prices error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch market prices' });
  }
});

// ── POST /api/tn/agriculture/farmer-register ───────────────
router.post('/farmer-register', async (req: Request, res: Response) => {
  try {
    const {
      userId, district, taluk, village, landHolding, soilType,
      irrigationType, crops, bankAccount, ifscCode,
    } = req.body;

    if (!userId || !district || !landHolding || !soilType || !irrigationType) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    // Check if already registered
    const existing = await prisma.farmerProfile.findUnique({ where: { userId: Number(userId) } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Farmer profile already exists', data: existing });
    }

    const farmer = await prisma.farmerProfile.create({
      data: {
        userId: Number(userId),
        district,
        taluk: taluk || '',
        village: village || '',
        landHolding: Number(landHolding),
        soilType,
        irrigationType: irrigationType.toUpperCase(),
        crops: crops || [],
        bankAccount,
        ifscCode,
      },
    });
    res.status(201).json({ success: true, data: farmer, message: 'Farmer registered successfully' });
  } catch (error) {
    console.error('[TN Agri] farmer register error:', error);
    res.status(500).json({ success: false, message: 'Failed to register farmer' });
  }
});

// ── GET /api/tn/agriculture/farmer-profile/:userId ─────────
router.get('/farmer-profile/:userId', async (req: Request, res: Response) => {
  try {
    const profile = await prisma.farmerProfile.findUnique({
      where: { userId: Number(req.params.userId) },
      include: {
        cropRecords: { orderBy: { sowingDate: 'desc' }, take: 5 },
        soilHealthRecord: { orderBy: { sampleDate: 'desc' }, take: 1 },
      },
    });
    if (!profile) return res.status(404).json({ success: false, message: 'Farmer profile not found' });
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('[TN Agri] farmer profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch farmer profile' });
  }
});

// ── POST /api/tn/agriculture/crop-record ───────────────────
router.post('/crop-record', async (req: Request, res: Response) => {
  try {
    const { farmerId, cropName, variety, sowingDate, expectedHarvest, areaAcres, irrigated, season } = req.body;
    if (!farmerId || !cropName || !sowingDate) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }
    const record = await prisma.cropRecord.create({
      data: {
        farmerId,
        cropName,
        variety: variety || 'Local',
        sowingDate: new Date(sowingDate),
        expectedHarvest: new Date(expectedHarvest),
        areaAcres: Number(areaAcres),
        irrigated: irrigated || false,
        season: season || 'Kharif',
      },
    });
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    console.error('[TN Agri] crop record error:', error);
    res.status(500).json({ success: false, message: 'Failed to create crop record' });
  }
});

// ── POST /api/tn/agriculture/soil-health ───────────────────
router.post('/soil-health', async (req: Request, res: Response) => {
  try {
    const { farmerId, surveyNumber, district, sampleDate, pH, nitrogen, phosphorus, potassium, organicCarbon, recommendation } = req.body;
    if (!farmerId || !surveyNumber) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }
    const record = await prisma.soilHealthRecord.create({
      data: {
        farmerId,
        surveyNumber,
        district,
        sampleDate: new Date(sampleDate || Date.now()),
        pH: Number(pH),
        nitrogen,
        phosphorus,
        potassium,
        organicCarbon: Number(organicCarbon),
        recommendation,
        nextTestDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    console.error('[TN Agri] soil health error:', error);
    res.status(500).json({ success: false, message: 'Failed to save soil health record' });
  }
});

// ── POST /api/tn/agriculture/ai-log ────────────────────────
router.post('/ai-log', async (req: Request, res: Response) => {
  try {
    const { userId, query, language, routedTo, response, model, latencyMs } = req.body;
    const log = await prisma.aILog.create({
      data: {
        userId: userId ? Number(userId) : null,
        query,
        language: language || 'en',
        routedTo,
        response,
        model: model || 'gemini-2.0-flash',
        latencyMs: latencyMs ? Number(latencyMs) : null,
      },
    });
    res.status(201).json({ success: true, data: log });
  } catch (error) {
    console.error('[TN Agri] AI log error:', error);
    res.status(500).json({ success: false, message: 'Failed to log AI interaction' });
  }
});

export default router;
