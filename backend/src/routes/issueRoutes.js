import { Router } from 'express';
import { createIssueController } from '../controllers/issueController.js';
import { validateIssuePayload } from '../middleware/validateIssue.js';

export function createIssueRouter(IssueModel) {
  const router = Router();
  const controller = createIssueController(IssueModel);

  router.get('/stats', controller.getIssueStats);
  router.get('/', controller.listIssues);
  router.get('/:id', controller.getIssueById);
  router.post('/', validateIssuePayload({ partial: false }), controller.createIssue);
  router.patch('/:id', validateIssuePayload({ partial: true }), controller.updateIssue);
  router.delete('/:id', controller.deleteIssue);

  return router;
}
