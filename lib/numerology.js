import cards from "../data/cards";

// Suma los dígitos y vuelve a sumar mientras el resultado pase de 22, así
// siempre cae en un arcano mayor. El 22 es El Loco, que en el mazo tiene id 0.
function toArcana(digits) {
  const steps = [];
  let current = digits;
  let number;
  do {
    const parts = [...current].map(Number);
    number = parts.reduce((a, b) => a + b, 0);
    steps.push(`${parts.join(" + ")} = ${number}`);
    current = String(number);
  } while (number > 22);
  return { number, card: cards[number % 22], steps: steps.join(" → ") };
}

// Las fechas llegan como "AAAA-MM-DD" (valor de <input type="date">) y se usan
// como texto: pasarlas por Date podría correr el día según la zona horaria.
export function personalArcana(birthDate) {
  const [year, month, day] = birthDate.split("-");
  return toArcana(day + month + year);
}

export function annualArcana(birthDate, year) {
  const [, month, day] = birthDate.split("-");
  return toArcana(day + month + year);
}

export function collectiveArcana(year) {
  return toArcana(String(year));
}
