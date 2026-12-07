/** URL base del backend NestJS (RF-11: la lógica de permisos vive en el servidor). */
export const environment = {
  apiUrl: 'http://localhost:3000',
  /** Mientras no haya PostgreSQL local, la UI usa el store en memoria alineado a los RF/RN. */
  useApi: false,
};
