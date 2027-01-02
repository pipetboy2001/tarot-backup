export async function saveReading({ person, question, cards, positions, synthesis, reading_date }) {
  const res = await fetch("/api/readings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ person, question, cards, positions, synthesis, reading_date }),
  });
  if (!res.ok) throw new Error("No se pudo guardar la lectura");
  return res.json();
}

export async function updateReading(id, { person, question, cards, positions, synthesis, reading_date }) {
  const res = await fetch(`/api/readings/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ person, question, cards, positions, synthesis, reading_date }),
  });
  if (!res.ok) throw new Error("No se pudo actualizar la lectura");
  return res.json();
}

export async function deleteReading(id) {
  const res = await fetch(`/api/readings/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("No se pudo eliminar la lectura");
  return res.json();
}

export async function fetchBirthDate(name) {
  const res = await fetch(`/api/people?name=${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error("No se pudo cargar la ficha");
  return (await res.json()).birth_date;
}

export async function updatePerson({ name, new_name, birth_date }) {
  const res = await fetch("/api/people", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, new_name, birth_date }),
  });
  if (!res.ok) throw new Error("No se pudo guardar la ficha");
  return res.json();
}

export async function fetchReadings() {
  const res = await fetch("/api/readings");
  if (!res.ok) throw new Error("No se pudo cargar el historial");
  return res.json();
}
