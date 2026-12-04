import { Schema, model } from 'mongoose';

const deviceSchema = new Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['laptop', 'desktop', 'printer', 'router', 'peripheral'], default: 'laptop' },
  serial: { type: String, unique: true, sparse: true },
  location: String,
  status: { type: String, enum: ['active', 'repair', 'retired'], default: 'active' },
  purchaseDate: Date,
}, { timestamps: true });

const ticketSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['open', 'in_progress', 'closed'], default: 'open' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  assignedTo: String,
  device: { type: Schema.Types.ObjectId, ref: 'Device' },
  closedAt: Date,
}, { timestamps: true });

export const Device = model('Device', deviceSchema);
export const Ticket = model('Ticket', ticketSchema);
