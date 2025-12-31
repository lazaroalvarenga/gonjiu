import express, { Request, Response } from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health';
import { authRouter } from './routes/auth';
import { checkInsRouter } from './routes/check-ins';
import { invoicesRouter } from './routes/invoices';
import { classOccurrencesRouter } from './routes/class-occurrences';
import { graduationsRouter } from './routes/graduations';
import { companiesRouter } from './routes/companies';
import { subscriptionsRouter } from './routes/subscriptions';
import { classesRouter } from './routes/classes';
import { productsRouter } from './routes/products';
import { pricesRouter } from './routes/prices';
import { profilesRouter } from './routes/profiles';
import { profileGuardiansRouter } from './routes/profile-guardians';
import { uploadRouter } from './routes/upload';
import { reportsRouter } from './routes/reports';
import { timelineRouter } from './routes/timeline';
import { notificationsRouter } from './routes/notifications';
import { retentionRouter } from './routes/retention';
import { invitesRouter } from './routes/invites';
import { registrationsRouter } from './routes/registrations';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware (only in non-test environments)
if (process.env.NODE_ENV !== 'test') {
  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.use('/health', healthRouter);

// Routes
app.use('/auth', authRouter);
app.use('/check-ins', checkInsRouter);
app.use('/invoices', invoicesRouter);
app.use('/class-occurrences', classOccurrencesRouter);
app.use('/graduations', graduationsRouter);
app.use('/companies', companiesRouter);
app.use('/subscriptions', subscriptionsRouter);
app.use('/classes', classesRouter);
app.use('/products', productsRouter);
app.use('/prices', pricesRouter);
app.use('/profiles', profilesRouter);
app.use('/profile-guardians', profileGuardiansRouter);
app.use('/upload', uploadRouter);
app.use('/reports', reportsRouter);
app.use('/timeline', timelineRouter);
app.use('/notifications', notificationsRouter);
app.use('/retention', retentionRouter);
app.use('/invites', invitesRouter);
app.use('/registrations', registrationsRouter);

// Root
app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Gonjiu API' });
});

export { app };
