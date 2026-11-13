import express, { Request, Response } from 'express';
import cors from 'cors';
import apiRoutes from './routes/index';
import { loggerMiddleware } from './middlewares/logger.middleware';

import {
  notFoundMiddleware,
  errorHandlerMiddleware
} from './middlewares/errorHandler.middleware';

const app = express();

app.use(cors());
app.use(express.json());

// 1. Logger
app.use(loggerMiddleware);

// 2. Rutas
app.use('/api/v1', apiRoutes);

// 3. Health Check
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'ControlLabs API operando correctamente',
    timestamp: new Date().toISOString()
  });
});

// 4. Rutas inexistentes
app.use(notFoundMiddleware);

// 5. Errores internos
app.use(errorHandlerMiddleware);

export default app;