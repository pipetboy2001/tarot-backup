import { useState } from "react";
import { personalArcana, annualArcana, collectiveArcana } from "../lib/numerology";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function ArcanaCard({ title, hint, arcana }) {
  const { number, card, steps } = arcana;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </CardHeader>
      <CardContent className="flex gap-4">
        <img
          src={card.image}
          alt={card.name}
          className="h-40 w-28 shrink-0 rounded object-cover border border-border"
        />
        <div className="min-w-0 space-y-2">
          <p className="text-lg font-semibold text-accent">
            {number} · {card.name}
          </p>
          <p className="text-sm text-muted-foreground">{card.keywords.join(" · ")}</p>
          <p className="text-sm">{card.meaning}</p>
          <p className="text-xs text-muted-foreground">{steps}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function Numerologia() {
  const [birthDate, setBirthDate] = useState("");
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const validYear = /^[1-9]\d{3}$/.test(year);
  const collective = validYear ? collectiveArcana(year) : null;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="field">
            <Label htmlFor="birth-date">Fecha de nacimiento</Label>
            <Input
              id="birth-date"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>
          <div className="field">
            <Label htmlFor="year">Año a consultar</Label>
            <Input
              id="year"
              inputMode="numeric"
              maxLength={4}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              aria-invalid={!validYear}
            />
            {!validYear && <p className="text-destructive text-sm">Escribe un año de 4 cifras.</p>}
          </div>
        </CardContent>
      </Card>

      {birthDate ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ArcanaCard
            title="Arcano personal"
            hint="Te acompaña toda la vida."
            arcana={personalArcana(birthDate)}
          />
          {validYear && (
            <ArcanaCard
              title={`Arcano anual ${year}`}
              hint="La energía de ese año para ti."
              arcana={annualArcana(birthDate, year)}
            />
          )}
        </div>
      ) : (
        <p className="text-muted-foreground">Ingresa una fecha de nacimiento para ver los arcanos.</p>
      )}

      {collective && (
        <p className="text-sm text-muted-foreground">
          Arcano de {year} para todos: {collective.number} · {collective.card.name} ({collective.steps})
        </p>
      )}
    </div>
  );
}
