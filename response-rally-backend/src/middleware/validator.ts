import { Request, Response, NextFunction } from 'express';
import { CompareRequestSchema } from '../types/request';
import { ValidationError } from '../utils/errors';

export const validateCompareRequest = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const validated = CompareRequestSchema.parse(req.body);
    req.body = validated; // Replace with validated & defaulted data
    next();
  } catch (error: any) {
    next(new ValidationError('Invalid request body', error.errors));
  }
};
