/**
 * Inserta `elemento` en `lista` en la posición indicada (base 0).
 * Si la posición es undefined o está fuera de rango, se agrega al final.
 * Devuelve un nuevo arreglo.
 */
export function insertarEnPosicion<T>(lista: T[], elemento: T, posicion?: number): T[] {
  const copia = [...lista];
  const indice =
    posicion === undefined || posicion === null
      ? copia.length
      : Math.max(0, Math.min(posicion, copia.length));
  copia.splice(indice, 0, elemento);
  return copia;
}
