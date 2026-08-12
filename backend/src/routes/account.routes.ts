import { Router } from 'express';

import { changePassword, getPasswordStatus, setPassword } from '../controllers/account.controller.js';
import { requireAuth } from '../middlewares/require-auth.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { changePasswordSchema, setPasswordSchema } from '../validators/account-password.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/password', getPasswordStatus);
router.post('/password', validateRequest({ body: setPasswordSchema }), setPassword);
router.patch('/password', validateRequest({ body: changePasswordSchema }), changePassword);

export default router;
