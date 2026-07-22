import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
export const createProperty = async (req: Request, res: Response) => {
  try {
    const property = await prisma.propertyTax.create({
      data: req.body
    });
    res.status(201).json(property);
  } catch (err) {
    res.status(400).json({ message: "Failed to create property", err });
  }
};

export const getPropertyByCode = async (req: Request, res: Response) => {
  try {
    const propertyCode = req.params.propertyCode as string;

    if (!propertyCode) {
      return res.status(400).json({ message: "propertyCode is required" });
    }

    const property = await prisma.propertyTax.findUnique({
      where: { propertyCode },
      include: { bills: true }
    });

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.json(property);
  } catch (_err) {
    res.status(500).json({ message: "Error fetching property" });
  }
};

export const updateProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const property = await prisma.propertyTax.update({
      where: { id: Number(id) },
      data: req.body
    });

    res.json(property);
  } catch (_err) {
    res.status(400).json({ message: "Failed to update property" });
  }
};

export const deleteProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.propertyTax.delete({
      where: { id: Number(id) }
    });

    res.json({ message: "Property deleted successfully" });
  } catch (_err) {
    res.status(400).json({ message: "Failed to delete property" });
  }
};


export const getAllPropertyTax = async (req: Request, res: Response) => {
  try {
    const properties = await prisma.propertyTax.findMany({
      include: {
        bills: {
          include: {
            payments: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.status(200).json({
      count: properties.length,
      data: properties
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch property tax records",
      error
    });
  }
};

export const getPropertyByCodeQuery = async (req: Request, res: Response) => {
  try {
    const propertyCode = req.query.propertyCode as string;
    if (!propertyCode) {
      return getAllPropertyTax(req, res);
    }

    const property = await prisma.propertyTax.findUnique({
      where: { propertyCode },
      include: { bills: { include: { payments: true } } }
    });

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.json(property);
  } catch (_err) {
    res.status(500).json({ message: "Error fetching property" });
  }
};