import pgPromise from 'pg-promise';
import 'dotenv/config';

const pgp = pgPromise();

const db = pgp({
  host: process.env.DB_HOST || 'db',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

export { db, pgp };
