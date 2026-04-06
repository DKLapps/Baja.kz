/**
 * Google Sheets CSV fetcher and parser.
 * Downloads public Google Sheets as CSV and parses into structured sections.
 */

import { parse } from "csv-parse/sync";

const SPREADSHEET_ID = "1HuwZD7d-HBTvmXMvE5Am6oKNuFfEI-lieOJHDLATTjU";

export async function fetchSheetCSV(gid = 0): Promise<string> {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}`;
  console.log(`Fetching CSV from Google Sheets (gid=${gid})...`);

  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Failed to fetch sheet: ${response.status} ${response.statusText}`);
  }

  const text = await response.text();
  console.log(`Fetched ${text.length} bytes, ${text.split("\n").length} lines`);
  return text;
}

// ─── Section types ──────────────────────────────────────────────────────────

export interface SuspensionRow {
  section: "suspension";
  category: string;
  brand: string;
  name: string;
  vehicleBrand: string;
  vehicleModel: string;
  generation: string;
  years: string;
  position: string;
  lift: string;
  url: string;
}

export interface LightingRow {
  section: "lighting";
  category: string;
  type: string;
  family: string;
  brand: string;
  sku: string;
  name: string;
  packaging: string;
  beamColor: string;
  lumens: string;
  watts: string;
  priceUsd: string;
  compatibility: string;
  url: string;
}

export interface StorageRow {
  section: "storage";
  category: string;
  type: string;
  series: string;
  brand: string;
  sku: string;
  name: string;
  volumeGallon: string;
  volumeLiter: string;
  colorMaterial: string;
  priceUsd: string;
  notes: string;
  url: string;
}

export interface RecoveryRow {
  section: "recovery";
  category: string;
  type: string;
  series: string;
  brand: string;
  sku: string;
  name: string;
  loadRating: string;
  ropeCompatibility: string;
  color: string;
  priceUsd: string;
  notes: string;
  url: string;
}

export type SheetRow = SuspensionRow | LightingRow | StorageRow | RecoveryRow;

// ─── Parser ─────────────────────────────────────────────────────────────────

/**
 * Detect which section a header row belongs to based on column patterns.
 */
function detectSection(headers: string[]): "suspension" | "lighting" | "storage" | "recovery" | null {
  const joined = headers.join(",").toLowerCase();

  // Exact matches first (most specific patterns)
  if (joined.includes("марка") && joined.includes("модель") && joined.includes("поколение")) return "suspension";
  if (joined.includes("позиция") && joined.includes("лифт")) return "suspension";

  // "Лифт" column without "Позиция" = ICON/Bilstein suspension sub-section
  if (joined.includes("лифт") && (joined.includes("серия шока") || joined.includes("диаметр"))) return "suspension";

  // Lighting patterns
  if (joined.includes("люмены") || joined.includes("семейство")) return "lighting";
  if (joined.includes("тип луча") || joined.includes("линза")) return "lighting";

  // Storage patterns
  if (joined.includes("объём") || joined.includes("галлон")) return "storage";
  // MAXTRAX: has "размер (мм)" and "вес"
  if (joined.includes("размер (мм)") || joined.includes("вес (кг")) return "storage";

  // Recovery patterns
  if (joined.includes("нагрузка") || joined.includes("wll") || joined.includes("mbs")) return "recovery";

  return null;
}

export function parseCSV(csvText: string): SheetRow[] {
  const rows: SheetRow[] = [];

  // Parse all rows as arrays
  const allRows: string[][] = parse(csvText, {
    skip_empty_lines: false,
    relax_column_count: true,
    trim: true,
  });

  let currentSection: "suspension" | "lighting" | "storage" | "recovery" | null = null;
  let currentHeaders: string[] = [];

  for (const row of allRows) {
    // Skip completely empty rows
    if (row.every((cell) => !cell.trim())) continue;

    const firstCell = (row[0] || "").trim().toLowerCase();

    // Check if this is a header row (starts with "категория")
    if (firstCell === "категория") {
      const section = detectSection(row);
      if (section) {
        currentSection = section;
        currentHeaders = row.map((h) => h.trim());
        console.log(`  Detected section: ${section} (${currentHeaders.length} columns)`);
        continue;
      }
    }

    // Skip rows before we identify a section
    if (!currentSection || !currentHeaders.length) continue;

    // Skip sub-header or label rows
    if (!row[0]?.trim() || row[0].trim().toLowerCase() === "категория") continue;

    // Parse based on section
    try {
      switch (currentSection) {
        case "suspension":
          rows.push(parseSuspensionRow(row, currentHeaders));
          break;
        case "lighting":
          rows.push(parseLightingRow(row, currentHeaders));
          break;
        case "storage":
          rows.push(parseStorageRow(row, currentHeaders));
          break;
        case "recovery":
          rows.push(parseRecoveryRow(row, currentHeaders));
          break;
      }
    } catch {
      // Skip malformed rows
    }
  }

  return rows;
}

function col(headers: string[], row: string[], ...names: string[]): string {
  for (const name of names) {
    const idx = headers.findIndex(
      (h) => h.toLowerCase().includes(name.toLowerCase())
    );
    if (idx >= 0 && row[idx]) return row[idx].trim();
  }
  return "";
}

function parseSuspensionRow(row: string[], headers: string[]): SuspensionRow {
  // Some sub-sections (ICON, Bilstein) use "Совместимость" instead of separate Марка/Модель columns
  const compat = col(headers, row, "Совместимость");

  return {
    section: "suspension",
    category: col(headers, row, "Категория"),
    brand: col(headers, row, "Бренд"),
    name: col(headers, row, "Наименование"),
    vehicleBrand: col(headers, row, "Марка"),
    vehicleModel: col(headers, row, "Модель") || compat, // Use Совместимость as model hint
    generation: col(headers, row, "Поколение"),
    years: col(headers, row, "Годы"),
    position: col(headers, row, "Позиция"),
    lift: col(headers, row, "Лифт"),
    url: col(headers, row, "Ссылка"),
  };
}

function parseLightingRow(row: string[], headers: string[]): LightingRow {
  return {
    section: "lighting",
    category: col(headers, row, "Категория"),
    type: col(headers, row, "Тип"),
    family: col(headers, row, "Семейство"),
    brand: col(headers, row, "Бренд"),
    sku: col(headers, row, "Артикул"),
    name: col(headers, row, "Наименование"),
    packaging: col(headers, row, "Упаковка"),
    beamColor: col(headers, row, "Цвет", "луч"),
    lumens: col(headers, row, "Люмен"),
    watts: col(headers, row, "Ватт"),
    priceUsd: col(headers, row, "Цена"),
    compatibility: col(headers, row, "Совместимость", "Примечание"),
    url: col(headers, row, "Ссылка"),
  };
}

function parseStorageRow(row: string[], headers: string[]): StorageRow {
  return {
    section: "storage",
    category: col(headers, row, "Категория"),
    type: col(headers, row, "Тип"),
    series: col(headers, row, "Серия"),
    brand: col(headers, row, "Бренд"),
    sku: col(headers, row, "SKU"),
    name: col(headers, row, "Наименование"),
    volumeGallon: col(headers, row, "галлон"),
    volumeLiter: col(headers, row, "литр"),
    colorMaterial: col(headers, row, "Цвет", "Материал"),
    priceUsd: col(headers, row, "Цена"),
    notes: col(headers, row, "Примечание"),
    url: col(headers, row, "Ссылка"),
  };
}

function parseRecoveryRow(row: string[], headers: string[]): RecoveryRow {
  return {
    section: "recovery",
    category: col(headers, row, "Категория"),
    type: col(headers, row, "Тип"),
    series: col(headers, row, "Серия"),
    brand: col(headers, row, "Бренд"),
    sku: col(headers, row, "SKU"),
    name: col(headers, row, "Наименование"),
    loadRating: col(headers, row, "Нагрузка", "WLL", "MBS"),
    ropeCompatibility: col(headers, row, "Совместимость", "трос"),
    color: col(headers, row, "Цвет"),
    priceUsd: col(headers, row, "Цена"),
    notes: col(headers, row, "Примечание"),
    url: col(headers, row, "Ссылка"),
  };
}
