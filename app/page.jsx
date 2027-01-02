"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { toast } from "sonner";
import { syncSynthesis, runSelfChecks } from "../lib/reading";
import { formatReadingDate } from "../lib/readingDate";
import { personKey, UNNAMED } from "../lib/people";
import { splitSynthesis } from "../lib/synthesisDisplay";
import cards from "../data/cards";
import spreads from "../data/spreads";
import { saveReading, fetchReadings, updateReading, deleteReading } from "../lib/historyStore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { Checkbox } from "../components/ui/checkbox";
import { SynthesisBlocks } from "../components/synthesis-blocks";
import { Numerologia } from "../components/numerologia";
import { PersonProfile } from "../components/person-profile";
import { LogoMark } from "../components/logo";
import { CopyLinkButton } from "../components/copy-link-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxCollection,
  ComboboxEmpty,
} from "../components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  LogOut,
  ShieldUser,
  Pencil,
  Plus,
  Minus,
  Check,
  Quote,
  RotateCcw,
  RefreshCw,
  MoreHorizontal,
  Trash2,
} from "lucide-react";

const TABS = ["Historial", "Numerología"];

export default function Home() {
  const { data: session } = useSession();
  const [tab, setTab] = useState(TABS[0]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") runSelfChecks();
  }, []);

  return (
    <div className="app">
      <div className="flex items-center justify-between mb-6">
        <h1 className="flex items-center gap-2 text-3xl font-semibold text-primary tracking-wide">
          <LogoMark className="size-7" />
          Tarot Backup
        </h1>
        <div className="flex items-center gap-3">
          {session?.user?.is_admin && (
            <a href="/admin">
              <Button variant="ghost" size="sm" type="button">
                <ShieldUser />
                Admin
              </Button>
            </a>
          )}
          <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/login" })}>
            <LogOut />
            Salir
          </Button>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <Button key={t} variant={tab === t ? "default" : "outline"} onClick={() => setTab(t)}>
            {t}
          </Button>
        ))}
      </div>

      {tab === "Historial" && <Historial isAdmin={!!session?.user?.is_admin} />}
      {tab === "Numerología" && <Numerologia />}
    </div>
  );
}

const CARD_CATEGORIES = [
  { label: "Todas", filter: () => true },
  { label: "Arcanos Mayores", filter: (c) => c.id < 22 },
  { label: "Bastos", filter: (c) => c.name.endsWith(" de Bastos") },
  { label: "Copas", filter: (c) => c.name.endsWith(" de Copas") },
  { label: "Espadas", filter: (c) => c.name.endsWith(" de Espadas") },
  { label: "Oros", filter: (c) => c.name.endsWith(" de Oros") },
];

function CardSlotSelect({ index, value, reversed, position, onChange, onReversedChange, onPositionChange }) {
  const [category, setCategory] = useState("Todas");
  const chosen = cards.find((c) => String(c.id) === value);
  const options = cards.filter(CARD_CATEGORIES.find((c) => c.label === category).filter);

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 p-2">
      {chosen ? (
        <img
          src={chosen.image}
          alt={chosen.name}
          className={`h-16 w-12 shrink-0 rounded object-cover border border-border ${reversed ? "rotate-180" : ""}`}
        />
      ) : (
        <div className="h-16 w-12 shrink-0 rounded border border-dashed border-border" />
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <Input
          value={position}
          onChange={(e) => onPositionChange(e.target.value)}
          placeholder={`Posición ${index + 1} (opcional)`}
          aria-label={`Nombre de la posición ${index + 1}`}
          maxLength={40}
        />
        <div className="flex gap-1.5">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-28 shrink-0" size="sm">
              <SelectValue>{(v) => v}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CARD_CATEGORIES.map((c) => (
                <SelectItem key={c.label} value={c.label}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Combobox
            items={options}
            itemToStringLabel={(c) => c.name}
            value={chosen ?? null}
            onValueChange={(item) => onChange(item ? String(item.id) : "")}
          >
            <ComboboxInput placeholder={`Buscar carta ${index + 1}...`} className="flex-1 min-w-0" />
            <ComboboxContent>
              <ComboboxEmpty>Sin resultados</ComboboxEmpty>
              <ComboboxList>
                <ComboboxCollection>
                  {(c) => (
                    <ComboboxItem key={c.id} value={c}>
                      {c.name}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Checkbox checked={reversed} onCheckedChange={onReversedChange} />
          Invertida
        </label>
      </div>
    </div>
  );
}

function emptySlots(n) {
  return Array.from({ length: n }, () => ({ id: "", reversed: false, position: "" }));
}

const NO_POSITIONS = "Sin nombres";

// Tirada que corresponde a los nombres actuales de las posiciones.
function spreadName(slots) {
  if (slots.every((s) => !s.position)) return NO_POSITIONS;
  const match = spreads.find(
    ({ positions }) => positions.length === slots.length && positions.every((p, i) => p === slots[i].position)
  );
  return match?.name ?? "Personalizada";
}

function cardLabel({ card, reversed }) {
  return `${card.name}${reversed ? " (invertida)" : ""}`;
}

function parseCardName(raw) {
  const reversed = raw.endsWith(" (invertida)");
  const name = reversed ? raw.slice(0, -" (invertida)".length) : raw;
  return { name, reversed, card: cards.find((c) => c.name === name) };
}

function CardLightbox({ entry, onClose }) {
  if (!entry) return null;
  const { card, name, reversed } = entry;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-sm overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {name}
            {reversed && <Badge variant="secondary">invertida</Badge>}
          </DialogTitle>
        </DialogHeader>
        {card?.image && (
          <img
            src={card.image}
            alt={name}
            className={`mx-auto max-h-[55vh] w-auto rounded-lg object-contain ${reversed ? "rotate-180" : ""}`}
          />
        )}
        {card?.keywords && (
          <p className="text-sm text-muted-foreground">
            {reversed && <span className="italic">Invertida — bloqueo o exceso de: </span>}
            {card.keywords.join(" · ")}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function HistorialSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1].map((i) => (
        <Card key={i}>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-6 w-2/3" />
            <div className="flex gap-4">
              <Skeleton className="h-40 w-28" />
              <Skeleton className="h-40 w-28" />
              <Skeleton className="h-40 w-28" />
            </div>
            <Skeleton className="h-16 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-8 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function Historial({ isAdmin }) {
  const [readings, setReadings] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [personFilter, setPersonFilter] = useState("");
  const [profile, setProfile] = useState(null);

  function openProfile(person) {
    setPersonFilter("");
    setProfile(person.trim());
    window.scrollTo(0, 0);
  }

  function onRenamed(newName) {
    const keys = [personKey(profile), personKey(newName)];
    setReadings((prev) => prev.map((r) => (keys.includes(personKey(r.person)) ? { ...r, person: newName } : r)));
    setProfile(newName);
  }

  useEffect(() => {
    fetchReadings()
      .then(setReadings)
      .catch(() => setError("No se pudo cargar el historial."));
  }, []);

  function onReuse(r) {
    setEditing({
      person: r.person,
      question: r.question || "",
      cards: r.cards,
      positions: r.positions,
      synthesis: "",
    });
  }

  function onSaved(saved) {
    setReadings((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      return exists ? prev.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...prev];
    });
    setEditing(null);
    setAdding(false);
  }

  async function confirmAndDelete() {
    const id = confirmDelete;
    setConfirmDelete(null);
    try {
      await deleteReading(id);
      setReadings((prev) => prev.filter((r) => r.id !== id));
      toast.success("Lectura eliminada");
    } catch {
      toast.error("No se pudo eliminar la lectura");
    }
  }

  if (error) return <p className="text-destructive">{error}</p>;
  if (!readings) return <HistorialSkeleton />;

  let filtered = readings;
  if (profile) {
    const date = (r) => r.reading_date ?? r.created_at;
    filtered = readings
      .filter((r) => personKey(r.person) === personKey(profile))
      .sort((a, b) => date(b).localeCompare(date(a)));
  } else if (personFilter) {
    filtered = readings.filter((r) => r.person.toLowerCase().includes(personFilter.toLowerCase()));
  }
  const personOptions = [...new Map(readings.map((r) => [personKey(r.person), r.person.trim()])).values()].sort();

  return (
    <div className="space-y-4">
      {profile ? (
        <PersonProfile
          name={profile}
          readingCount={filtered.length}
          isAdmin={isAdmin}
          people={personOptions}
          onBack={() => setProfile(null)}
          onAdd={() => setEditing({ person: profile })}
          onRenamed={onRenamed}
        />
      ) : (
        <div className="flex gap-2">
          <Combobox items={personOptions} onInputValueChange={setPersonFilter}>
            <ComboboxInput placeholder="Filtrar por persona..." className="max-w-xs" showClear />
            <ComboboxContent>
              <ComboboxEmpty>Sin coincidencias</ComboboxEmpty>
              <ComboboxList>
                <ComboboxCollection>
                  {(name) => <ComboboxItem key={name} value={name}>{name}</ComboboxItem>}
                </ComboboxCollection>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <Button onClick={() => setAdding(true)}>
            <Plus />
            Agregar lectura
          </Button>
        </div>
      )}
      {readings.length === 0 && <p className="text-muted-foreground">Todavía no hay lecturas guardadas.</p>}
      {readings.length > 0 && filtered.length === 0 && !profile && (
        <p className="text-muted-foreground">Ninguna lectura coincide con "{personFilter}".</p>
      )}
      {filtered.map((r) => {
        const { breakdown, summary } = splitSynthesis(r.synthesis);
        const displayDate = formatReadingDate(r);

        return (
          <Card key={r.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  {profile || personKey(r.person) === personKey(UNNAMED) ? (
                    <strong>{r.person}</strong>
                  ) : (
                    <button
                      type="button"
                      title={`Ver ficha de ${r.person}`}
                      onClick={() => openProfile(r.person)}
                      className="font-bold underline decoration-primary/50 underline-offset-4 hover:text-primary"
                    >
                      {r.person}
                    </button>
                  )}
                  <Badge variant="secondary">{displayDate}</Badge>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon-sm">
                        <MoreHorizontal />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onReuse(r)}>
                      <RefreshCw />
                      Re-tirar
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(r.id)}>
                        <Trash2 />
                        Eliminar
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {r.question && (
                <blockquote className="flex items-start gap-2 border-l-2 border-primary/50 pl-3 mb-4 text-lg italic">
                  <Quote className="size-4 shrink-0 mt-1.5 text-primary/60" aria-hidden="true" />
                  <span className="first-letter:uppercase">{r.question}</span>
                </blockquote>
              )}

              <div className="flex flex-wrap gap-4 mb-4">
                {r.cards.map((raw, i) => {
                  const entry = parseCardName(raw);
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!entry.card}
                      onClick={() => entry.card && setLightbox(entry)}
                      className="flex flex-col items-center gap-1 text-center disabled:cursor-default"
                    >
                      {entry.card ? (
                        <img
                          src={entry.card.image}
                          alt={entry.name}
                          className={`h-40 w-28 rounded object-cover border border-border transition-transform hover:-translate-y-1 hover:shadow-lg ${
                            entry.reversed ? "rotate-180" : ""
                          }`}
                        />
                      ) : (
                        <div className="h-40 w-28 rounded border border-dashed border-border" />
                      )}
                      <span className="max-w-28 text-xs text-muted-foreground wrap-break-word">
                        {r.positions?.[i] || `#${i + 1}`}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-medium">
                        {entry.name}
                        {entry.reversed && <RotateCcw className="size-3 text-accent" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {breakdown.length > 0 && (
                  <div className="space-y-1">
                    {breakdown.map((line, i) => (
                      <p key={i} className="text-sm text-muted-foreground whitespace-pre-line">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
                {summary && (
                  <div className="border-l-4 border-l-accent bg-muted/30 rounded-r-md p-3">
                    <SynthesisBlocks text={summary} question={r.question} />
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <CopyLinkButton
                  url={`${window.location.origin}/r/${r.id}`}
                  label="Copiar link para compartir"
                />
                {isAdmin && (
                  <Button variant="ghost" size="sm" onClick={() => setEditing(r)}>
                    <Pencil />
                    Editar
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {(editing || adding) && (
        <ReadingFormDialog
          reading={editing}
          people={personOptions}
          onClose={() => {
            setEditing(null);
            setAdding(false);
          }}
          onSaved={onSaved}
        />
      )}

      <CardLightbox entry={lightbox} onClose={() => setLightbox(null)} />

      <AlertDialog open={!!confirmDelete} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar esta lectura?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El link para compartir dejará de funcionar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmAndDelete}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function slotCards(slots) {
  return slots
    .filter((s) => s.id)
    .map((s) => ({ ...cards.find((c) => String(c.id) === s.id), reversed: s.reversed }));
}

function ReadingFormDialog({ reading, people, onClose, onSaved }) {
  const isNew = !reading?.id;
  const [person, setPerson] = useState(reading?.person ?? "");
  const [question, setQuestion] = useState(reading?.question ?? "");
  const [date, setDate] = useState(reading?.reading_date ?? "");
  const initialSlots = (reading?.cards ?? [])
    .map((raw, i) => {
      const { card, reversed } = parseCardName(raw);
      return card ? { id: String(card.id), reversed, position: reading.positions?.[i] ?? "" } : null;
    })
    .filter(Boolean);
  const [count, setCount] = useState(Math.max(1, initialSlots.length || 3));
  const [slots, setSlots] = useState(() => [...initialSlots, ...emptySlots(count - initialSlots.length)]);
  const [synthesis, setSynthesis] = useState(reading?.synthesis ?? "");
  const [error, setError] = useState("");

  function changeSlots(next) {
    setSlots(next);
    setSynthesis(syncSynthesis(synthesis, slotCards(slots), slotCards(next)));
  }

  function setCountAndResize(n) {
    const clamped = Math.min(Math.max(1, n), 10);
    setCount(clamped);
    changeSlots([...slots.slice(0, clamped), ...emptySlots(clamped - slots.length)]);
  }

  // Aplica los nombres de una tirada sin descartar cartas ya elegidas: si hay
  // más cartas que posiciones, las que sobran quedan sin nombre.
  function applySpread(name) {
    const positions = spreads.find((s) => s.name === name)?.positions;
    const used = slots.findLastIndex((s) => s.id) + 1;
    const length = positions ? Math.max(positions.length, used) : slots.length;
    setCount(length);
    setSlots(
      [...slots, ...emptySlots(length - slots.length)]
        .slice(0, length)
        .map((s, i) => ({ ...s, position: positions?.[i] ?? "" }))
    );
  }

  function renamePosition(index, position) {
    setSlots(slots.map((s, i) => (i === index ? { ...s, position } : s)));
  }

  function updateSlot(index, patch) {
    changeSlots(slots.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const selectedCards = slots
      .map((s) => ({ ...s, card: cards.find((c) => String(c.id) === s.id) }))
      .filter((s) => s.card);
    if (selectedCards.length === 0) {
      setError("Elige al menos una carta.");
      return;
    }
    const positions = selectedCards.map((s) => s.position.trim());
    const payload = {
      person: person.trim() || UNNAMED,
      question,
      cards: selectedCards.map(cardLabel),
      positions: positions.some(Boolean) ? positions : null,
      synthesis,
      reading_date: date || null,
    };
    try {
      const saved = isNew ? await saveReading(payload) : await updateReading(reading.id, payload);
      onSaved(saved);
    } catch {
      setError("No se pudo guardar.");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] w-full overflow-y-auto sm:max-w-lg md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isNew ? "Agregar lectura" : "Editar lectura"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="field">
              <Label>Persona</Label>
              <Input list="people" value={person} onChange={(e) => setPerson(e.target.value)} />
              <datalist id="people">
                {people.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
            <div className="field">
              <Label>Pregunta</Label>
              <Input value={question} onChange={(e) => setQuestion(e.target.value)} />
            </div>
            <div className="field">
              <Label>Fecha</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <Label>Cantidad de cartas</Label>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setCountAndResize(count - 1)}>
                  <Minus />
                </Button>
                <span className="w-6 text-center">{count}</span>
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setCountAndResize(count + 1)}>
                  <Plus />
                </Button>
              </div>
            </div>
          </div>
          <div className="field">
            <Label>Tipo de tirada</Label>
            <Select value={spreadName(slots)} onValueChange={applySpread}>
              <SelectTrigger className="w-full">
                <SelectValue>{(v) => v}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {[NO_POSITIONS, ...spreads.map((s) => s.name)].map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="field">
            <Label>Cartas</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slots.map((slot, i) => (
                <CardSlotSelect
                  key={i}
                  index={i}
                  value={slot.id}
                  reversed={slot.reversed}
                  onChange={(v) => updateSlot(i, { id: v })}
                  onReversedChange={(r) => updateSlot(i, { reversed: r })}
                  position={slot.position}
                  onPositionChange={(p) => renamePosition(i, p)}
                />
              ))}
            </div>
          </div>
          <div className="field">
            <Label>Resultado</Label>
            <Textarea rows={4} value={synthesis} onChange={(e) => setSynthesis(e.target.value)} />
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              <Check />
              {isNew ? "Guardar lectura" : "Guardar cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
