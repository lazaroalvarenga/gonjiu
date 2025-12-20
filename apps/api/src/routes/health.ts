import { Router, Request, Response } from 'express';
import { HealthResponse } from '@gonjiu/types';

const router: Router = Router();
const startTime = Date.now();

router.get('/', (req: Request, res: Response) => {
  const uptime = Math.floor((Date.now() - startTime) / 1000);
  const response: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime,
  };

  res.json(response);
});

export { router as healthRouter };
