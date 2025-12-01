```typescript
import { Request, Response, NextFunction } from 'express';
import { validationService } from './validationService';

export const messageValidationMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = req.body;
    const isValid = await validationService.validateMessage(message);

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid ISO 20022 message' });
    }

    next();
  } catch (error: any) {
    console.error('Error during message validation:', error);
    return res.status(500).json({ error: 'Internal server error during message validation' });
  }
};
```