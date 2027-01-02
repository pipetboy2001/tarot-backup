// Nombre que se guarda cuando una lectura no indica persona: no identifica a
// nadie, así que no tiene ficha.
export const UNNAMED = "Sin nombre";

// Las lecturas guardan el nombre tal como se escribió. Dos nombres son la misma
// persona si solo cambian las mayúsculas o los espacios de los bordes.
export function personKey(name) {
  return name.trim().toLowerCase();
}
