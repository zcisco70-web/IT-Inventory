import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import router from './routes';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', router);
app.get('/health', (_req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3000;
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/it-inventory';

mongoose.connect(uri)
  .then(() => app.listen(port, () => console.log(`API on http://localhost:${port}`)))
  .catch(err => { console.error('MongoDB connection error', err); process.exit(1); });
