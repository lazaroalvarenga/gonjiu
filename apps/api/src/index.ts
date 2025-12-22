import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { healthRouter } from './routes/health';
import { authRouter } from './routes/auth';
import { checkInsRouter } from './routes/check-ins';
import { invoicesRouter } from './routes/invoices';
import { graduationsRouter } from './routes/graduations';
import { productsRouter } from './routes/products';
import { pricesRouter } from './routes/prices';
import { subscriptionsRouter } from './routes/subscriptions';
import { profilesRouter } from './routes/profiles';
import { classesRouter } from './routes/classes';
import { classOccurrencesRouter } from './routes/class-occurrences';
import { companiesRouter } from './routes/companies';
import { profileGuardiansRouter } from './routes/profile-guardians';
import { uploadRouter } from './routes/upload';
import { reportsRouter } from './routes/reports';
import { notificationsRouter } from './routes/notifications';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/health', healthRouter);
app.use('/auth', authRouter);
app.use('/check-ins', checkInsRouter);
app.use('/invoices', invoicesRouter);
app.use('/graduations', graduationsRouter);
app.use('/products', productsRouter);
app.use('/prices', pricesRouter);
app.use('/subscriptions', subscriptionsRouter);
app.use('/profiles', profilesRouter);
app.use('/classes', classesRouter);
app.use('/class-occurrences', classOccurrencesRouter);
app.use('/companies', companiesRouter);
app.use('/profile-guardians', profileGuardiansRouter);
app.use('/upload', uploadRouter);
app.use('/reports', reportsRouter);
app.use('/notifications', notificationsRouter);

// Root
app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Gonjiu API' });
});

// Start server - listen on all interfaces (0.0.0.0) to allow connections from mobile devices
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API server running on http://localhost:${PORT}`);
  console.log(`📱 Access from mobile: http://YOUR_LOCAL_IP:${PORT}`);
  console.log(`   Find your IP: ipconfig getifaddr en0 (macOS)`);
});
