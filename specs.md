# Bausteine – 3D-Bauplan-Trainer

## 1. Übersicht

Eine Single-Page-Application zum Üben von räumlichem Vorstellungsvermögen.
Zielgruppe: Kinder (ca. 11 Jahre), die sich auf eine Schularbeit in Geometrie vorbereiten.

Die App hat zwei Übungsbereiche:

1. **Würfelgebäude**: Baupläne (Gitter mit Höhenzahlen), isometrische 3D-Ansichten und Seitenansichten.
2. **Quadergebäude**: Kompositionen aus farbigen 1×2×4-Quadern auf einem Grundraster, mit Draufsicht und Seitenansichten.

---

## 2. Tech-Stack

| Komponente       | Technologie                        |
| ---------------- | ---------------------------------- |
| Framework        | React 18+ mit TypeScript           |
| Build-Tool       | Vite                               |
| Styling          | Tailwind CSS                       |
| Routing          | React Router v6 (HashRouter)       |
| 3D-Darstellung   | Isometrische SVG-Projektion        |
| State            | React Context / useState           |
| Deployment       | GitHub Pages via GitHub Actions    |
| Lokal            | Docker Compose                     |
| Backend          | Keins – vollständig clientseitig   |

---

## 3. Seiten / Routen

### Würfelgebäude

| Route                   | Seite                       | Beschreibung                                                     |
| ----------------------- | --------------------------- | ---------------------------------------------------------------- |
| `/`                     | Startseite                  | Übungskategorie- und Modusauswahl                                |
| `/wuerfel/plan-ansichten` | Plan → Seitenansichten    | Bauplan gegeben, 4 Seitenansichten zeichnen (ohne Draufsicht)    |
| `/wuerfel/3d-auswahl`  | 3D → Plan auswählen         | Isometrische 3D-Ansicht gegeben, richtigen Bauplan wählen (MC)   |
| `/wuerfel/3d-plan`     | 3D → Plan erstellen          | Isometrische 3D-Ansicht gegeben, Bauplan selbst erstellen        |
| `/wuerfel/sandbox`     | Freies Bauen                 | Bauplan frei erstellen, Ansichten + 3D live sehen                |

### Quadergebäude

| Route                     | Seite                        | Beschreibung                                                     |
| ------------------------- | ---------------------------- | ---------------------------------------------------------------- |
| `/quader/seiten-draufsicht` | Seitenansichten → Draufsicht | 4 Seitenansichten gegeben, richtige Draufsicht wählen (MC)      |
| `/quader/draufsicht-seiten` | Draufsicht → Seitenansichten | Draufsicht gegeben, Seitenansichten zeichnen                    |

---

## 4. Kernkonzepte

### 4.1 Würfelgebäude – Bauplan

Ein Bauplan ist ein 2D-Gitter (Zeilen × Spalten), in dem jede Zelle eine **Höhenzahl** (0–n) enthält.

```
2  1  0
3  2  1
1  0  0
```

### 4.2 Würfelgebäude – Seitenansichten

4 Seitenansichten (ohne Draufsicht):

| Ansicht                     | Blickrichtung                |
| --------------------------- | ---------------------------- |
| **Vorderansicht**           | Von vorne (unterste Zeile)   |
| **Rückansicht**             | Von hinten (oberste Zeile)   |
| **Seitenansicht rechts**    | Von rechts (letzte Spalte)   |
| **Seitenansicht links**     | Von links (erste Spalte)     |

### 4.3 Würfelgebäude – Isometrische 3D-Darstellung

Der Bauplan wird als isometrische SVG-Grafik gerendert. Jeder Einheitswürfel wird mit drei sichtbaren Flächen dargestellt (oben, links, rechts). Verdeckte Würfel werden nicht gezeichnet. Die Darstellung zeigt die Struktur von schräg oben.

### 4.4 Quadergebäude

Kompositionen aus **1×2×4-Quadern** in verschiedenen Orientierungen:
- Liegend (1×2×4, 2×1×4, 1×4×2, 4×1×2, 2×4×1, 4×2×1)
- Stehend (verschiedene Achsen)

Jeder Quader hat eine eigene **Farbe** zur Unterscheidung. Quader werden auf einem Grundraster (z.B. 6×6) platziert und dürfen sich nicht überlappen.

### 4.5 Quadergebäude – Ansichten

- **Draufsicht**: Blick von oben. Zeigt die farbigen Flächen der obersten sichtbaren Quader pro Zelle.
- **Seitenansichten** (4 Seiten): Farbige Seitenprofile. Jede Zelle zeigt die Farbe des Quaders, der an dieser Position von der jeweiligen Seite aus sichtbar ist.

### 4.6 Interaktion

- **Bauplan-Gitter**: Klick → Höhenzahl erhöhen (zyklisch). Rechtsklick → verringern.
- **Ansichten-Gitter (Würfel)**: Klick → Zelle füllen/leeren (Toggle).
- **Quader-Ansichten**: Klick → nächste Farbe wählen (zyklisch durch die verfügbaren Quader-Farben).
- **Multiple-Choice**: Klick auf eine der Auswahlkarten.

---

## 5. Übungsmodi

### 5.1 Würfel: Plan → Seitenansichten

1. App generiert einen zufälligen Bauplan.
2. Kind sieht den Bauplan (Gitter mit Höhenzahlen).
3. Daneben: leere 2D-Gitter für 4 Seitenansichten.
4. Kind füllt die Ansichten-Gitter per Klick aus.
5. „Prüfen" → sofortige Rückmeldung.

### 5.2 Würfel: 3D-Ansicht → Plan auswählen (Multiple Choice)

1. App generiert einen Bauplan und rendert die isometrische 3D-Ansicht.
2. App generiert 3 weitere Distraktoren (ähnliche, aber unterschiedliche Baupläne).
3. Kind wählt den richtigen Bauplan aus 4 Optionen.
4. Sofortige Rückmeldung (richtig/falsch).

### 5.3 Würfel: 3D-Ansicht → Plan erstellen

1. App generiert einen Bauplan und zeigt die isometrische 3D-Ansicht.
2. Kind füllt ein leeres Bauplan-Gitter aus.
3. „Prüfen" → Vergleich mit Original, Zellen-Feedback.

### 5.4 Würfel: Freies Bauen (Sandbox)

1. Leeres Bauplan-Gitter.
2. Kind baut frei.
3. 4 Seitenansichten + isometrische 3D-Ansicht werden **live** aktualisiert.

### 5.5 Quader: Seitenansichten → Draufsicht (Multiple Choice)

1. App generiert ein Quadergebäude und berechnet alle Ansichten.
2. Kind sieht die 4 farbigen Seitenansichten.
3. App zeigt 4 mögliche Draufsichten (1 korrekt + 3 Distraktoren).
4. Kind wählt die richtige Draufsicht.

### 5.6 Quader: Draufsicht → Seitenansichten

1. App generiert ein Quadergebäude.
2. Kind sieht die farbige Draufsicht.
3. Kind zeichnet die 4 Seitenansichten (Farb-Klick-Gitter).
4. „Prüfen" → Rückmeldung.

---

## 6. Schwierigkeitsgrade

### Würfelgebäude

| Stufe      | Gittergröße | Max. Höhe |
| ---------- | ----------- | --------- |
| **Leicht** | 3 × 3       | 3         |
| **Mittel** | 4 × 4       | 4         |
| **Schwer** | 5 × 5       | 5         |

### Quadergebäude

| Stufe      | Grundraster | Anzahl Quader |
| ---------- | ----------- | ------------- |
| **Leicht** | 6 × 6       | 2–3           |
| **Mittel** | 6 × 6       | 3–4           |
| **Schwer** | 8 × 8       | 4–5           |

---

## 7. Rückmeldung und Validierung

- **Korrekte Zellen**: Grüne Hervorhebung.
- **Falsche Zellen**: Rote Hervorhebung.
- **Fehlende Zellen**: Orange Hervorhebung.
- **Multiple Choice**: Richtige Antwort grün, falsche Auswahl rot.
- **Ablauf**: Fehler korrigieren + erneut prüfen, oder „Nächste Aufgabe", oder „Lösung anzeigen".

---

## 8. UI / UX

- **Kindgerecht**: Große Klickflächen, klare Farben, einfache Sprache (Deutsch).
- **Responsive**: Desktop und Tablet (min. 768px).
- **Dark Mode**: Toggle in Kopfzeile, gespeichert in `localStorage`.
- **Startseite**: Zwei Kategorien (Würfelgebäude, Quadergebäude), jeweils mit Modus-Karten.

### Quader-Farbpalette

6 gut unterscheidbare Farben: Rot, Blau, Grün, Gelb, Orange, Lila.

---

## 9. Deployment

- **GitHub Pages**: GitHub Actions Workflow bei Push auf `main`.
- **Lokal**: `docker compose up` → http://localhost:5173/study/
