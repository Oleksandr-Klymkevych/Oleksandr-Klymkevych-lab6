import crypto from 'crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const ALIAS_REGEX = /^[A-Za-z0-9_-]{4,16}$/;
const RESERVED_ALIASES = new Set(['api', 'api-docs', 'health']);

export const isValidHttpUrl = (value) => {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
};

export const isValidAlias = (alias) => {
  if (typeof alias !== 'string') {
    return false;
  }
  if (!ALIAS_REGEX.test(alias)) {
    return false;
  }
  return !RESERVED_ALIASES.has(alias.toLowerCase());
};

export const generateShortCode = (length = 6) => {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[bytes[i] & 63];
  }
  return code;
};

export const formatLink = (row, baseUrl) => ({
  shortCode: row.short_code,
  shortUrl: `${baseUrl}/${row.short_code}`,
  originalUrl: row.original_url,
  clicks: row.clicks,
  createdAt: new Date(row.created_at).toISOString(),
});
