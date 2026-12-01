import { Router } from 'express';
import { db } from '../db.js';
import {
  isValidHttpUrl,
  isValidAlias,
  generateShortCode,
  formatLink,
} from '../utils.js';

const router = Router();
const BASE_URL = (process.env.BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

router.post('/', async (req, res) => {
  const { originalUrl, alias } = req.body ?? {};

  if (!isValidHttpUrl(originalUrl)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Некоректна URL-адреса. Дозволено лише коректні адреси з протоколом http або https',
    });
  }

  const hasCustomAlias = alias !== undefined && alias !== '';

  if (hasCustomAlias) {
    if (!isValidAlias(alias)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Неприпустимий формат alias. Дозволено 4-16 латинських літер, цифр, дефісів або підкреслень (крім системних слів)',
      });
    }

    try {
      const inserted = await db.one(
        `INSERT INTO links (short_code, original_url)
         VALUES ($1, $2)
         RETURNING short_code, original_url, clicks, created_at`,
        [alias, originalUrl]
      );

      return res
        .status(201)
        .location(`/api/links/${inserted.short_code}`)
        .json(formatLink(inserted, BASE_URL));
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          error: 'Conflict',
          message: 'Запропонований alias уже використовується',
        });
      }
      throw err;
    }
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateShortCode(6);
    if (!isValidAlias(code)) {
      continue;
    }

    try {
      const inserted = await db.one(
        `INSERT INTO links (short_code, original_url)
         VALUES ($1, $2)
         RETURNING short_code, original_url, clicks, created_at`,
        [code, originalUrl]
      );

      return res
        .status(201)
        .location(`/api/links/${inserted.short_code}`)
        .json(formatLink(inserted, BASE_URL));
    } catch (err) {
      if (err.code === '23505') {
        continue;
      }
      throw err;
    }
  }

  return res.status(500).json({
    error: 'Internal Server Error',
    message: 'Не вдалося згенерувати унікальний короткий код',
  });
});

router.get('/', async (req, res) => {
  const rows = await db.any(
    'SELECT short_code, original_url, clicks, created_at FROM links ORDER BY created_at DESC'
  );
  return res.status(200).json(rows.map((row) => formatLink(row, BASE_URL)));
});

router.get('/:code', async (req, res) => {
  const { code } = req.params;
  if (!isValidAlias(code)) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Посилання із вказаним кодом не знайдено',
    });
  }

  const row = await db.oneOrNone(
    'SELECT short_code, original_url, clicks, created_at FROM links WHERE short_code = $1',
    [code]
  );

  if (!row) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Посилання із вказаним кодом не знайдено',
    });
  }

  return res.status(200).json(formatLink(row, BASE_URL));
});

router.patch('/:code', async (req, res) => {
  const { code } = req.params;
  const { originalUrl } = req.body ?? {};

  if (!isValidHttpUrl(originalUrl)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Некоректна URL-адреса. Дозволено лише коректні адреси з протоколом http або https',
    });
  }

  if (!isValidAlias(code)) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Посилання із вказаним кодом не знайдено',
    });
  }

  const updated = await db.oneOrNone(
    `UPDATE links
     SET original_url = $1
     WHERE short_code = $2
     RETURNING short_code, original_url, clicks, created_at`,
    [originalUrl, code]
  );

  if (!updated) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Посилання із вказаним кодом не знайдено',
    });
  }

  return res.status(200).json(formatLink(updated, BASE_URL));
});

router.delete('/:code', async (req, res) => {
  const { code } = req.params;
  if (!isValidAlias(code)) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Посилання із вказаним кодом не знайдено',
    });
  }

  const deleted = await db.oneOrNone(
    'DELETE FROM links WHERE short_code = $1 RETURNING short_code',
    [code]
  );

  if (!deleted) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'Посилання із вказаним кодом не знайдено',
    });
  }

  return res.status(204).send();
});

export default router;
