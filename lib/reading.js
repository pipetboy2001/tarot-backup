import cards from "../data/cards";
import connectors from "../data/connectors";

export function drawCards(n) {
  const count = Math.min(Math.max(1, n), cards.length);
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

// Una carta invertida aporta las mismas palabras clave, pero bloqueadas o en
// exceso (igual que se explica en el detalle de la carta).
function asNarrated(card) {
  if (!card.reversed) return card;
  return {
    ...card,
    name: `${card.name} (invertida)`,
    keywords: card.keywords.map((k) => `${k} en bloqueo o exceso`),
  };
}

// Recibe cartas del mazo, con `reversed: true` en las invertidas.
export function combineCards(cardsInOrder) {
  const drawn = cardsInOrder.map(asNarrated);
  if (drawn.length === 0) return "";
  if (drawn.length === 1) {
    const [card] = drawn;
    return `Al salir sola, ${card.name} habla de ${card.keywords[0]} sin nada más que la matice.`;
  }

  const sentences = [];
  for (let i = 0; i < drawn.length - 1; i++) {
    const template = connectors[i % connectors.length];
    sentences.push(template(drawn[i], drawn[i + 1]));
  }
  const allKeywords = drawn.map((c) => c.keywords[0]).join(", ");
  sentences.push(`En conjunto, esta tirada habla de ${allKeywords}.`);
  return sentences.join(" ");
}

// Síntesis que corresponde al pasar de las cartas `before` a `after`: se
// regenera solo si el texto está vacío o es el automático. Lo escrito a mano se
// conserva. También reconoce el texto automático guardado antes de que las
// invertidas contaran.
export function syncSynthesis(text, before, after) {
  const isAuto =
    text === combineCards(before) ||
    text === combineCards(before.map((c) => ({ ...c, reversed: false })));
  return isAuto || !text.trim() ? combineCards(after) : text;
}

export function runSelfChecks() {
  for (const n of [1, 3, 10]) {
    const drawn = drawCards(n);
    console.assert(drawn.length === n, `drawCards(${n}) debería devolver ${n} cartas`);
    console.assert(new Set(drawn.map((c) => c.id)).size === n, `drawCards(${n}) no debería repetir cartas`);
    console.assert(combineCards(drawn).length > 0, `combineCards no debería devolver texto vacío para N=${n}`);

    const flipped = drawn.map((c, i) => (i === 0 ? { ...c, reversed: true } : c));
    console.assert(combineCards(flipped) !== combineCards(drawn), `una invertida debería cambiar el texto para N=${n}`);
    console.assert(syncSynthesis("texto propio", drawn, flipped) === "texto propio", "no debería pisar texto escrito a mano");
    console.assert(
      syncSynthesis(combineCards(drawn), drawn, flipped) === combineCards(flipped),
      "debería regenerar el texto automático"
    );
  }
}
