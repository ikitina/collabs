
import { Request, Response, NextFunction } from 'express';

export const loggerMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  const inicio = Date.now();

  console.log(
    `[AUDITORÍA] ${new Date().toISOString()} | ${req.method} ${req.originalUrl}`
  );

  res.on('finish', () => {
    const duracion = Date.now() - inicio;

    console.log(
      `[AUDITORÍA] Estado: ${res.statusCode} | Duración: ${duracion} ms`
    );
  });

  next();
};
