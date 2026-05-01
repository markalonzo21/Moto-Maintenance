import { OCRResult } from "@/types";

function extractDate(text: string): { value: string | null; confidence: number } {
  const patterns = [
    /(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/,
    /(\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2})/,
    /(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{2,4})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        const parsed = new Date(match[1].replace(/[.\-]/g, "/"));
        if (!isNaN(parsed.getTime())) {
          return { value: parsed.toISOString(), confidence: 0.85 };
        }
      } catch {
        continue;
      }
    }
  }
  return { value: null, confidence: 0 };
}

function extractFuelAmount(text: string): { value: number | null; confidence: number } {
  const patterns = [
    /(\d+[.,]\d{2,3})\s*(?:l|liter|litre|lt)\b/i,
    /(?:qty|volume|fuel|litres?|liters?)\s*[:\s]\s*(\d+[.,]\d{2,3})/i,
    /(\d+[.,]\d{3})\s*(?:l|lt)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const val = parseFloat(match[1].replace(",", "."));
      if (!isNaN(val) && val > 0.5 && val < 200) {
        return { value: val, confidence: 0.8 };
      }
    }
  }
  return { value: null, confidence: 0 };
}

function extractTotalCost(text: string): { value: number | null; confidence: number } {
  const patterns = [
    /(?:total|amount|bayar|harga)\s*[:\s]*(?:rp\.?\s*)?(\d[\d.,]+)/i,
    /(?:rp\.?\s*)(\d[\d.,]{4,})/i,
    /(?:\$|€|£)\s*(\d+[.,]\d{2})/,
    /(\d+[.,]\d{2})\s*(?:total|amount)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const cleaned = match[1].replace(/\./g, "").replace(",", ".");
      const val = parseFloat(cleaned);
      if (!isNaN(val) && val > 0) {
        return { value: val, confidence: 0.75 };
      }
    }
  }
  return { value: null, confidence: 0 };
}

function extractPricePerLiter(text: string): { value: number | null; confidence: number } {
  const patterns = [
    /(?:price|harga)\s*(?:per)?\s*(?:liter|litre|l)\s*[:\s]*(?:rp\.?\s*)?(\d[\d.,]+)/i,
    /(?:rp\.?\s*)(\d{4,6})\s*\/\s*(?:l|liter)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const cleaned = match[1].replace(/\./g, "").replace(",", ".");
      const val = parseFloat(cleaned);
      if (!isNaN(val) && val > 0) {
        return { value: val, confidence: 0.7 };
      }
    }
  }
  return { value: null, confidence: 0 };
}

function extractStation(text: string): { value: string | null; confidence: number } {
  const knownStations = [
    "pertamina", "shell", "bp", "total", "puma", "caltex", "petronas",
    "chevron", "mobil", "esso", "pioneer",
  ];

  const lower = text.toLowerCase();
  for (const station of knownStations) {
    if (lower.includes(station)) {
      return {
        value: station.charAt(0).toUpperCase() + station.slice(1),
        confidence: 0.9,
      };
    }
  }

  const spbuMatch = text.match(/(?:spbu|station|pom bensin)[:\s]+([^\n]+)/i);
  if (spbuMatch) {
    return { value: spbuMatch[1].trim(), confidence: 0.6 };
  }

  return { value: null, confidence: 0 };
}

export function parseReceiptOCR(rawText: string): OCRResult {
  const date = extractDate(rawText);
  const fuelAmount = extractFuelAmount(rawText);
  const totalCost = extractTotalCost(rawText);
  const pricePerLiter = extractPricePerLiter(rawText);
  const station = extractStation(rawText);

  return {
    date: date.value,
    fuelAmount: fuelAmount.value,
    totalCost: totalCost.value,
    pricePerLiter: pricePerLiter.value,
    station: station.value,
    confidence: {
      date: date.confidence,
      fuelAmount: fuelAmount.confidence,
      totalCost: totalCost.confidence,
      pricePerLiter: pricePerLiter.confidence,
      station: station.confidence,
    },
  };
}

export function isLowConfidence(score: number): boolean {
  return score < 0.6;
}
