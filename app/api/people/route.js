import { auth } from "../../../auth";
import pool from "../../../lib/db";
import { personKey } from "../../../lib/people";

// La fecha de nacimiento es un dato personal: todo este endpoint es solo admin.
async function forbidden() {
  const session = await auth();
  return session?.user?.is_admin ? null : Response.json({ error: "No autorizado" }, { status: 403 });
}

export async function GET(request) {
  const denied = await forbidden();
  if (denied) return denied;

  const name = new URL(request.url).searchParams.get("name") ?? "";
  const { rows } = await pool.query("SELECT birth_date FROM people WHERE key = $1", [personKey(name)]);
  return Response.json({ birth_date: rows[0]?.birth_date ?? null });
}

// Guarda la ficha. Si `new_name` ya es de otra persona, las une: las lecturas
// quedan con ese nombre y, si no se indicó fecha, se conserva la que ya tenía.
export async function PUT(request) {
  const denied = await forbidden();
  if (denied) return denied;

  const { name, new_name, birth_date } = await request.json();
  const newName = new_name?.trim();
  if (!name || !newName) return Response.json({ error: "Falta el nombre" }, { status: 400 });

  const from = personKey(name);
  const to = personKey(newName);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows: people } = await client.query("SELECT DISTINCT person FROM readings");
    const spellings = people.map((r) => r.person).filter((p) => [from, to].includes(personKey(p)));
    await client.query("UPDATE readings SET person = $1 WHERE person = ANY($2)", [newName, spellings]);

    const { rows: deleted } = await client.query(
      "DELETE FROM people WHERE key = ANY($1) RETURNING key, birth_date",
      [[from, to]]
    );
    const kept = from === to ? null : deleted.find((p) => p.key === to)?.birth_date;
    const finalDate = birth_date || kept || null;
    if (finalDate) {
      await client.query("INSERT INTO people (key, birth_date) VALUES ($1, $2)", [to, finalDate]);
    }

    await client.query("COMMIT");
    return Response.json({ name: newName, birth_date: finalDate });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
