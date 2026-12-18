import { Router } from 'express';
import { createApplicationController } from '../controllers/applications.js';

export function applicationRouter(repository) {
  const router = Router();
  const controller = createApplicationController(repository);
  router.route('/').get(controller.list).post(controller.create);
  router.route('/:id').get(controller.get).patch(controller.update).delete(controller.remove);
  return router;
}
