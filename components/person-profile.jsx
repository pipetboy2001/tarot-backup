import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, Pencil, Plus } from "lucide-react";
import { fetchBirthDate, updatePerson } from "../lib/historyStore";
import { personalArcana, annualArcana } from "../lib/numerology";
import { personKey } from "../lib/people";
import { ArcanaCard } from "./numerologia";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

// Encabezado de la ficha de una persona; sus lecturas las lista el historial.
// La fecha de nacimiento y lo que se calcula con ella son solo para el admin.
export function PersonProfile({ name, readingCount, isAdmin, people, onBack, onAdd, onRenamed }) {
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft />
        Volver al historial
      </Button>
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">{name}</h2>
            <p className="text-sm text-muted-foreground">
              {readingCount} {readingCount === 1 ? "lectura" : "lecturas"}
            </p>
          </div>
          <Button onClick={onAdd}>
            <Plus />
            Agregar lectura
          </Button>
        </CardContent>
      </Card>
      {isAdmin && <PrivateDetails key={name} name={name} people={people} onRenamed={onRenamed} />}
    </div>
  );
}

function PrivateDetails({ name, people, onRenamed }) {
  // undefined: cargando; null: sin fecha.
  const [birthDate, setBirthDate] = useState(undefined);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const year = String(new Date().getFullYear());

  useEffect(() => {
    fetchBirthDate(name)
      .then(setBirthDate)
      .catch(() => setError("No se pudo cargar la ficha."));
  }, [name]);

  if (error) return <p className="text-destructive">{error}</p>;
  if (birthDate === undefined) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span>
          {birthDate
            ? `Nació el ${new Date(birthDate).toLocaleDateString("es", { dateStyle: "long", timeZone: "UTC" })}`
            : "Sin fecha de nacimiento"}{" "}
          · dato visible solo para admin
        </span>
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
          <Pencil />
          Editar ficha
        </Button>
      </div>
      {birthDate && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ArcanaCard title="Arcano personal" hint="Le acompaña toda la vida." arcana={personalArcana(birthDate)} />
          <ArcanaCard
            title={`Arcano anual ${year}`}
            hint="La energía de este año para esta persona."
            arcana={annualArcana(birthDate, year)}
          />
        </div>
      )}
      {editing && (
        <PersonFormDialog
          name={name}
          birthDate={birthDate}
          people={people}
          onClose={() => setEditing(false)}
          onSaved={(saved) => {
            setEditing(false);
            setBirthDate(saved.birth_date);
            onRenamed(saved.name);
          }}
        />
      )}
    </div>
  );
}

function PersonFormDialog({ name, birthDate, people, onClose, onSaved }) {
  const [newName, setNewName] = useState(name);
  const [date, setDate] = useState(birthDate ?? "");
  const [saving, setSaving] = useState(false);
  const newKey = personKey(newName);
  const mergeWith = newKey !== personKey(name) && people.find((p) => personKey(p) === newKey);

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      onSaved(await updatePerson({ name, new_name: newName, birth_date: date || null }));
      toast.success(mergeWith ? "Personas unidas" : "Ficha guardada");
    } catch {
      toast.error("No se pudo guardar la ficha");
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar ficha</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="field">
            <Label htmlFor="person-name">Nombre</Label>
            <Input id="person-name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <p className="text-xs text-muted-foreground">Se cambia en todas sus lecturas.</p>
          </div>
          <div className="field">
            <Label htmlFor="person-birth-date">Fecha de nacimiento (opcional)</Label>
            <Input id="person-birth-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {mergeWith && (
            <p className="text-sm text-destructive">
              Ya existe {mergeWith}. Las lecturas de ambas quedarán en una sola ficha y no se podrán volver a separar
              automáticamente.
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || !newKey}>
              <Check />
              {mergeWith ? "Unir personas" : "Guardar ficha"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
