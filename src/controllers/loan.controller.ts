
import { Request, Response } from 'express';

export class LoanController {

  // Registrar una nueva solicitud de préstamo
  static createLoan(req: Request, res: Response): void {

    const {
      aula,
      numeroPC,
      nombreGuardaEntrega,
      instructorRecibe
    } = req.body;

    res.status(201).json({
      status: 'success',
      message: 'Préstamo registrado exitosamente',
      data: {
        id: Date.now(),
        aula,
        numeroPC,
        nombreGuardaEntrega,
        instructorRecibe
      }
    });
  }
}
