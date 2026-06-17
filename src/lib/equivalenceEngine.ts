export interface CarbonEquivalence {
  value: number;
  unit: 'g' | 'kg' | 't';
  displayValue: string;
}

export interface ImpactVisualization {
  treesNeeded: number;
  carMiles: number;
  flightMiles: number;
  hamburgers: number;
  showers: number;
  plasticBottles: number;
}

export function convertCarbon(kgCO2: number): CarbonEquivalence {
  if (kgCO2 === null || kgCO2 === undefined || isNaN(kgCO2)) {
    return { value: 0, unit: 'g', displayValue: '0g CO₂' };
  }

  if (kgCO2 < 0.001) {
    return {
      value: 0,
      unit: 'g',
      displayValue: '0g CO₂',
    };
  }

  if (kgCO2 < 1) {
    const grams = Math.round(kgCO2 * 1000);
    return {
      value: grams,
      unit: 'g',
      displayValue: `${grams.toLocaleString()}g CO₂`,
    };
  }

  if (kgCO2 < 1000) {
    const display = kgCO2 < 10 ? kgCO2.toFixed(2) : kgCO2.toFixed(1);
    return {
      value: kgCO2,
      unit: 'kg',
      displayValue: `${parseFloat(display)}kg CO₂`,
    };
  }

  const tons = kgCO2 / 1000;
  const display = tons < 10 ? tons.toFixed(2) : tons.toFixed(1);
  return {
    value: tons,
    unit: 't',
    displayValue: `${parseFloat(display)}t CO₂`,
  };
}

export function formatCarbonValueSmart(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0kg CO₂';
  }
  return convertCarbon(value).displayValue;
}

export function getCarbonUnit(value: number): 'g' | 'kg' | 't' {
  if (value < 1) return 'g';
  if (value < 1000) return 'kg';
  return 't';
}

export function formatValueForChart(value: number): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }

  if (value < 0.01) return '0';
  if (value < 1) return (value * 1000).toFixed(0) + 'g';
  if (value < 10) return value.toFixed(2);
  if (value < 100) return value.toFixed(1);
  return Math.round(value).toString();
}

export function calculateImpactVisualization(kgCO2: number): ImpactVisualization {
  const safeValue = kgCO2 || 0;

  return {
    treesNeeded: Math.max(0, Math.round(safeValue / 21)),
    carMiles: Math.max(0, Math.round(safeValue / 0.21)),
    flightMiles: Math.max(0, Math.round(safeValue / 0.255)),
    hamburgers: Math.max(0, Math.round(safeValue / 3.5)),
    showers: Math.max(0, Math.round(safeValue / 0.9)),
    plasticBottles: Math.max(0, Math.round(safeValue / 0.082)),
  };
}

export function generateEquivalences(kgCO2: number): string[] {
  const impact = calculateImpactVisualization(kgCO2);
  const equivalences: string[] = [];

  if (impact.treesNeeded > 0) {
    equivalences.push(`Equivalent to ${impact.treesNeeded} tree${impact.treesNeeded > 1 ? 's' : ''} absorbing CO₂ for a year`);
  }
  if (impact.carMiles > 0) {
    equivalences.push(`Same as driving ${impact.carMiles} mile${impact.carMiles > 1 ? 's' : ''} in a petrol car`);
  }
  if (impact.flightMiles > 0) {
    equivalences.push(`Equivalent to ${impact.flightMiles} mile${impact.flightMiles > 1 ? 's' : ''} on a short-haul flight`);
  }
  if (impact.hamburgers > 0) {
    equivalences.push(`Same as ${impact.hamburgers} hamburger${impact.hamburgers > 1 ? 's' : ''}`);
  }
  if (impact.showers > 0) {
    equivalences.push(`Equivalent to ${impact.showers} 10-minute shower${impact.showers > 1 ? 's' : ''}`);
  }

  return equivalences.slice(0, 3);
}

export function safeNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && !isNaN(value) && isFinite(value)) {
    return value;
  }
  return fallback;
}

export function safeDivide(numerator: number, denominator: number): number {
  if (denominator === 0 || isNaN(denominator) || isNaN(numerator)) {
    return 0;
  }
  return numerator / denominator;
}

export function safePercentage(value: number, total: number): number {
  const safeValue = safeNumber(value);
  const safeTotal = safeNumber(total);

  if (safeTotal === 0) return 0;
  const percentage = (safeValue / safeTotal) * 100;
  return Math.min(100, Math.max(0, percentage));
}
