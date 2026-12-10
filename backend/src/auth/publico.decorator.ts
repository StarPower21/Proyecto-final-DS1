import { SetMetadata } from '@nestjs/common';

export const ES_PUBLICO = 'esPublico';

/** Marca una ruta como accesible sin JWT (registro, login). Todo lo demás exige autenticación. */
export const Publico = () => SetMetadata(ES_PUBLICO, true);
