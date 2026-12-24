import { Router } from 'express';
import * as controller from '../controllers/login-history.js';
import { asyncHandler, fail } from '../utils/http.js';

const router = Router();
router.get('/', asyncHandler(controller.list));
router.get('/:id', asyncHandler(controller.view));
router.post('/', (req, res) => fail(res, 405, 'Login history is read-only'));
router.put('/:id', (req, res) => fail(res, 405, 'Login history is read-only'));
router.delete('/:id', (req, res) => fail(res, 405, 'Login history is read-only'));
export default router;
