
import { Request, Response } from "express"
import { prisma } from "../lib/prisma"


/**
 * CREATE Land Record
 */
export const createLandRecord = async (req: Request, res: Response) => {
  try {
    const {
      surveyNumber,
      pattaNumber,
      landExtent,
      landClassification,
      userId
    } = req.body

    const record = await prisma.landRecord.create({
      data: {
        surveyNumber,
        pattaNumber,
        landExtent,
        landClassification,
        userId
      }
    })

    res.status(201).json(record)
  } catch (error) {
    res.status(500).json({ message: "Failed to create land record", error })
  }
}

/**
 * READ – Get all Land Records
 */
export const getAllLandRecords = async (req: Request, res: Response) => {
  try {
    const surveyNumber = req.query.surveyNumber as string | undefined;

    const where = surveyNumber ? { surveyNumber } : {};

    const records = await prisma.landRecord.findMany({
      where,
      include: {
        user: {
          select: {
            full_name: true,
            district: true
          }
        }
      }
    })

    res.json({ data: records, total: records.length })
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch land records", error })
  }
}

/**
 * READ – Get Land Record by Survey Number
 */
export const getLandRecordBySurvey = async (req: Request, res: Response) => {
  try {
    const { surveyNumber, district } = req.query

    const record = await prisma.landRecord.findFirst({
      where: {
        surveyNumber: String(surveyNumber),
        user: {
          district: String(district)
        }
      },
      include: {
        user: true
      }
    })

    if (!record) {
      return res.status(404).json({ message: "Record not found" })
    }

    res.json(record)
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch record", error })
  }
}

/**
 * UPDATE Land Record
 */
export const updateLandRecord = async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    const record = await prisma.landRecord.update({
      where: { id: Number(id) },
      data: req.body
    })

    res.json(record)
  } catch (error) {
    res.status(500).json({ message: "Failed to update land record", error })
  }
}

/**
 * DELETE Land Record
 */
export const deleteLandRecord = async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    await prisma.landRecord.delete({
      where: { id: Number(id) }
    })

    res.json({ message: "Land record deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: "Failed to delete land record", error })
  }
}

export const getLandRecordsByUserId = async (req: Request, res: Response) => {
    try {
      const { userId } = req.params
  
      const records = await prisma.landRecord.findMany({
        where: {
          userId: Number(userId)
        },
        include: {
          user: {
            select: {
              full_name: true,
              district: true
            }
          }
        }
      })
  
      res.json(records)
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch land records by user", error })
    }
  }
  
  
export const updateLandRecordAuthentication = async (
    req: Request,
    res: Response
  ) => {
    try {
      const { id } = req.params
      const { isAuthenticated } = req.body
  
      const record = await prisma.landRecord.update({
        where: { id: Number(id) },
        data: { isAuthenticated }
      })
  
      res.json(record)
    } catch (error) {
      res.status(500).json({ message: "Failed to update authentication status", error })
    }
  }
  