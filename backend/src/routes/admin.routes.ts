import { Router } from 'express';

import { ROLES } from '../constants/roles.js';
import { listStudents, me } from '../controllers/admin.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';

const router = Router();

// Admin auth is handled by Better Auth (`/api/auth/*`); these routes expose
// admin profile info and are protected by the ADMIN role allowlist.
router.get('/me', authorizeRoles(ROLES.ADMIN), me);
router.get('/students', authorizeRoles(ROLES.ADMIN), listStudents);

export default router;
