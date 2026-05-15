import express from 'express';
import cors from 'cors';
import { config } from './config';
import authRoutes from './routes/auth';
import vaultRoutes from './routes/vault';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/vault', vaultRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(errorHandler);

export default app;
