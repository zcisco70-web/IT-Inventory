import { Router, Request, Response } from 'express';
import { Model } from 'mongoose';
import { Device, Ticket } from './models';

const collections: Record<string, Model<any>> = {
  devices: Device,
  tickets: Ticket,
};

/** Generates a REST CRUD router for a Mongoose model. */
function crud(model: Model<any>): Router {
  const r = Router();

  r.get('/', async (req: Request, res: Response) => {
    res.json(await model.find({ ...req.query }).lean());
  });

  r.get('/:id', async (req, res) => {
    const doc = await model.findById(req.params.id).lean();
    doc ? res.json(doc) : res.status(404).json({ error: 'Not found' });
  });

  r.post('/', async (req, res) => {
    try {
      res.status(201).json(await model.create(req.body));
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  r.put('/:id', async (req, res) => {
    try {
      const doc = await model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      doc ? res.json(doc) : res.status(404).json({ error: 'Not found' });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  r.delete('/:id', async (req, res) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    doc ? res.status(204).end() : res.status(404).json({ error: 'Not found' });
  });

  return r;
}

const router = Router();

function toCsv(rows: any[]): string {
  if (!rows.length) return '';
  const headers = Array.from(new Set(rows.flatMap(r => Object.keys(r))));
  const esc = (v: any) => {
    if (v === null || v === undefined) return '';
    const s = v instanceof Date ? v.toISOString() : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(','), ...rows.map(r => headers.map(h => esc(r[h])).join(','))].join('\n');
}

/** Data download: GET /api/export/devices.csv or tickets.csv */
router.get('/export/:collection.csv', async (req, res) => {
  const model = collections[req.params.collection];
  if (!model) return res.status(404).json({ error: 'Unknown collection' });
  const rows = await model.find().lean();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.collection}.csv"`);
  res.send('\uFEFF' + toCsv(rows)); // BOM so Excel reads accents correctly
});

/** Stats using MongoDB aggregation pipelines. */
router.get('/stats', async (_req, res) => {
  const devicesByStatus = await Device.aggregate([
    { $group: { _id: '$status', total: { $sum: 1 } } },
    { $project: { _id: 0, status: '$_id', total: 1 } },
  ]);
  const ticketsByStatus = await Ticket.aggregate([
    { $group: { _id: '$status', total: { $sum: 1 } } },
    { $project: { _id: 0, status: '$_id', total: 1 } },
  ]);
  const ticketsPerDevice = await Ticket.aggregate([
    { $match: { device: { $ne: null } } },
    { $group: { _id: '$device', total: { $sum: 1 } } },
    { $lookup: { from: 'devices', localField: '_id', foreignField: '_id', as: 'device' } },
    { $unwind: '$device' },
    { $project: { _id: 0, device: '$device.name', total: 1 } },
    { $sort: { total: -1 } },
    { $limit: 5 },
  ]);
  res.json({ devicesByStatus, ticketsByStatus, ticketsPerDevice });
});

/** Closing a ticket stamps closedAt. */
router.post('/tickets/:id/close', async (req, res) => {
  const t = await Ticket.findByIdAndUpdate(req.params.id, { status: 'closed', closedAt: new Date() }, { new: true });
  t ? res.json(t) : res.status(404).json({ error: 'Not found' });
});

for (const [name, model] of Object.entries(collections)) {
  router.use(`/${name}`, crud(model));
}

export default router;
