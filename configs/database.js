import { Sequelize } from 'sequelize';
import pg from 'pg'; // <-- Forzar la inclusión del paquete en el build de Vercel
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL || process.env.DB;
const isSupabaseHost = (process.env.DB_HOST || connectionString || '').includes('supabase');
const isSSL =
  process.env.DB_SSL === 'true' ||
  (process.env.DB_SSL !== 'false' && (Boolean(process.env.VERCEL) || isSupabaseHost));

const sslOptions = isSSL
  ? {
      require: true,
      rejectUnauthorized: false
    }
  : undefined;

/**
 * Construye la configuración de conexión para pg.Pool reutilizada por sesiones y Sequelize.
 */
export function createPgPoolConfig() {
  const base = {
    max: 2, // Se reduce para entornos Serverless para no agotar el pool de Supabase
    ...(sslOptions ? { ssl: sslOptions } : {})
  };

  if (!process.env.DB_HOST && connectionString) {
    return {
      ...base,
      connectionString
    };
  }

  return {
    ...base,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'postgres',
    user: process.env.DB_USER,
    password: process.env.DB_PASS
  };
}

const sequelizeOptions = {
  dialect: 'postgres',
  dialectModule: pg, // <-- Asignar directamente el conector
  logging: process.env.NODE_ENV !== 'production' ? console.log : false,
  pool: {
    max: 2, // Se reduce para entornos Serverless para no agotar el pool de Supabase
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: sslOptions ? { ssl: sslOptions } : {}
};

const sequelize =
  !process.env.DB_HOST && connectionString
    ? new Sequelize(connectionString, sequelizeOptions)
    : new Sequelize(
        process.env.DB_NAME || 'postgres',
        process.env.DB_USER,
        process.env.DB_PASS,
        {
          ...sequelizeOptions,
          host: process.env.DB_HOST,
          port: Number(process.env.DB_PORT || 5432)
        }
      );

export default sequelize;