/** URL base del backend NestJS (RF-11: la lógica de permisos vive en el servidor). */
export const environment = {
  apiUrl: 'http://localhost:3000',
  /** Activar la comunicación con el backend conectado a PostgreSQL en Neon. */
  useApi: true,
};