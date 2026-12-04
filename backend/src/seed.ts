import 'dotenv/config';
import mongoose from 'mongoose';
import { Device, Ticket } from './models';

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/it-inventory');
  await Promise.all([Device.deleteMany({}), Ticket.deleteMany({})]);

  const [laptop, printer, router] = await Device.create([
    { name: 'Portátil Dell 01', type: 'laptop', serial: 'DL-0001', location: 'Oficina', purchaseDate: new Date('2024-02-10') },
    { name: 'Impresora HP Planta 1', type: 'printer', serial: 'HP-4412', location: 'Planta 1', status: 'repair' },
    { name: 'Router principal', type: 'router', serial: 'RT-0007', location: 'Sala de servidores' },
  ]);

  await Ticket.create([
    { title: 'No imprime', description: 'Atasco de papel recurrente', priority: 'high', device: printer._id, assignedTo: 'Marc' },
    { title: 'Wi-Fi lento', priority: 'medium', device: router._id, status: 'in_progress' },
    { title: 'Actualizar SO', priority: 'low', device: laptop._id, status: 'closed', closedAt: new Date() },
  ]);

  console.log('Seed data created');
  await mongoose.disconnect();
})();
