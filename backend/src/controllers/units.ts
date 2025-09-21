import { Request, Response } from 'express';
import db from '../database/db';
import { z } from 'zod';

const unitSchema = z.object({
  name: z.string().min(2),
  department_id: z.number()
});

export async function getAllUnits(req: Request, res: Response) {
  try {
    const units = await db('units')
      .select('units.*', 'departments.name as department_name')
      .leftJoin('departments', 'units.department_id', 'departments.id')
      .orderBy('units.name');
    res.json(units);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch units' });
  }
}

export async function getUnitById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const unit = await db('units')
      .select('units.*', 'departments.name as department_name')
      .leftJoin('departments', 'units.department_id', 'departments.id')
      .where('units.id', id)
      .first();
    
    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    
    res.json(unit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch unit' });
  }
}

export async function getUnitSubUnits(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const subUnits = await db('sub_units')
      .where({ unit_id: id })
      .orderBy('name');
    res.json(subUnits);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sub-units' });
  }
}

export async function createUnit(req: Request, res: Response) {
  try {
    const data = unitSchema.parse(req.body);
    const [id] = await db('units').insert(data);
    const unit = await db('units')
      .select('units.*', 'departments.name as department_name')
      .leftJoin('departments', 'units.department_id', 'departments.id')
      .where('units.id', id)
      .first();
    res.status(201).json(unit);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to create unit' });
  }
}

export async function updateUnit(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = unitSchema.parse(req.body);
    
    await db('units').where({ id }).update(data);
    const unit = await db('units')
      .select('units.*', 'departments.name as department_name')
      .leftJoin('departments', 'units.department_id', 'departments.id')
      .where('units.id', id)
      .first();
    
    if (!unit) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    
    res.json(unit);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: 'Failed to update unit' });
  }
}

export async function deleteUnit(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const deleted = await db('units').where({ id }).delete();
    
    if (!deleted) {
      return res.status(404).json({ error: 'Unit not found' });
    }
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete unit' });
  }
} 