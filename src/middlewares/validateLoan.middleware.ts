
import { Request, Response, NextFunction } from 'express';
import { CreateLoanDTO } from '../dtos/loan.dto';

export const validateLoanMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  const {
    aula,
    numeroPC,
    nombreGuardaEntrega,
    instructorRecibe
  } = req.body;

  const errores: string[] = [];

  if (!aula || typeof aula !== 'string' || !aula.trim()) {
    errores.push('El campo aula es obligatorio y debe ser texto');
  }

  if (
    numeroPC === undefined ||
    numeroPC === null ||
    typeof numeroPC !== 'number' ||
    !Number.isInteger(numeroPC) ||
    numeroPC <= 0
  ) {
    errores.push('El campo numeroPC debe ser un número entero positivo');
  }

  if (
    !nombreGuardaEntrega ||
    typeof nombreGuardaEntrega !== 'string' ||
    !nombreGuardaEntrega.trim()
  ) {
    errores.push('El campo nombreGuardaEntrega es obligatorio y debe ser texto');
  }

  if (
    !instructorRecibe ||
    typeof instructorRecibe !== 'string' ||
    !instructorRecibe.trim()
  ) {
    errores.push('El campo instructorRecibe es obligatorio y debe ser texto');
  }

  if (errores.length > 0) {
    res.status(400).json({
      status: 'error',
      message: 'Error de validación',
      errors: errores
    });
    return;
  }

  const datosValidados: CreateLoanDTO = {
    aula,
    numeroPC,
    nombreGuardaEntrega,
    instructorRecibe
  };

  req.body = datosValidados;

  next();
};
