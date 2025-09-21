import { Request, Response } from 'express';
import db from '../database/db';
import { z } from 'zod';

const subUnitSchema = z.object({
  name: z.string().min(2),
  unit_id: z.number()
});

export async function getAllSubUnits(req: Request, res: Response) {
  try {
    const subUnits = await db('sub_units')
      .select('sub_units.*', 'units.name as unit_name')
      .leftJoin('units', 'sub_units.unit_id', 'units.id')
      .orderBy('sub_units.name');
    res.json(subUnits);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sub-units' });
  }
}

export async function getSubUnitById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const subUnit = await db('sub_units')
      .select('sub_units.*', 'units.name as unit_name')
      .leftJoin('units', 'sub_units.unit_id', 'units.id')
      .where('sub_units.id', id)
      .first();
    
    if (!subUnit) {
      return res.status(404).json({ error: 'Sub-unit not found' });
    }
    
    res.json(subUnit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sub-unit' });
  }
}

export async function createSubUnit(req: Request, res: Response) {
  try {
    const data = subUnitSchema.parse(req.body);
    const [id] = await db('sub_units').insert(data);
    const subUnit = await db('sub_units')
      .select('sub_units.*', 'units.name as unit_name')
      .leftJoin('units', 'sub_units.unit_id', 'units.id')
      .where('sub_units.id', id)
      .first();
    res.status(201).json(subUnit);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to create sub-unit' });
  }
}

export async function updateSubUnit(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = subUnitSchema.parse(req.body);
    
    await db('sub_units').where({ id }).update(data);
    const subUnit = await db('sub_units')
      .select('sub_units.*', 'units.name as unit_name')
      .leftJoin('units', 'sub_units.unit_id', 'units.id')
      .where('sub_units.id', id)
      .first();
    
    if (!subUnit) {
      return res.status(404).json({ error: 'Sub-unit not found' });
    }
    
    res.json(subUnit);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to update sub-unit' });
  }
}

export async function deleteSubUnit(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const deleted = await db('sub_units').where({ id }).delete();
    
    if (!deleted) {
      return res.status(404).json({ error: 'Sub-unit not found' });
    }
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete sub-unit' });
  }
} 