import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import * as vaultService from '../services/vault';

const router = Router();

router.use(authMiddleware);

router.get('/overview', async (_req, res, next) => {
  try {
    const overview = await vaultService.getVaultOverview();
    res.json(overview);
  } catch (err) {
    next(err);
  }
});

router.post('/sync', async (_req, res, next) => {
  try {
    const overview = await vaultService.syncVault();
    res.json(overview);
  } catch (err) {
    next(err);
  }
});

router.get('/notes', async (req, res, next) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q : undefined;
    const notes = await vaultService.listNotes(query);
    res.json(notes);
  } catch (err) {
    next(err);
  }
});

router.get('/notes/:id', async (req, res, next) => {
  try {
    const note = await vaultService.getNote(Number(req.params.id));
    if (!note) {
      res.status(404).json({ message: '笔记不存在' });
      return;
    }
    res.json(note);
  } catch (err) {
    next(err);
  }
});

export default router;
