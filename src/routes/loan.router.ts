
import { Router } from 'express';
import { LoanController } from '../controllers/loan.controller';
import { validateLoanMiddleware } from '../middlewares/validateLoan.middleware';

const router = Router();

// Registrar préstamo con validación previa
router.post(
  '/',
  validateLoanMiddleware,
  LoanController.createLoan
);

export default router;
