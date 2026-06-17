export interface ActivityInput {
  category: string;
  activityType: string;
  quantity: number;
  unit: string;
}

export interface CarbonResult {
  carbonKg: number;
  description: string;
  category: string;
}

export const EMISSION_FACTORS = {
  transport: {
    'car_diesel': { factor: 0.21, unit: 'km', name: 'Car (Diesel)' },
    'car_petrol': { factor: 0.19, unit: 'km', name: 'Car (Petrol)' },
    'car_electric': { factor: 0.05, unit: 'km', name: 'Electric Car' },
    'car_hybrid': { factor: 0.11, unit: 'km', name: 'Hybrid Car' },
    'bus_local': { factor: 0.089, unit: 'km', name: 'Local Bus' },
    'bus_coach': { factor: 0.027, unit: 'km', name: 'Coach Bus' },
    'train_national': { factor: 0.041, unit: 'km', name: 'National Train' },
    'train_international': { factor: 0.035, unit: 'km', name: 'International Train' },
    'metro': { factor: 0.041, unit: 'km', name: 'Metro/Subway' },
    'bike': { factor: 0, unit: 'km', name: 'Bicycle' },
    'walking': { factor: 0, unit: 'km', name: 'Walking' },
    'flight_short': { factor: 0.255, unit: 'km', name: 'Flight (Short Haul <1500km)' },
    'flight_medium': { factor: 0.156, unit: 'km', name: 'Flight (Medium Haul 1500-4000km)' },
    'flight_long': { factor: 0.15, unit: 'km', name: 'Flight (Long Haul >4000km)' },
    'motorcycle': { factor: 0.113, unit: 'km', name: 'Motorcycle' },
  },
  food: {
    'beef': { factor: 27.0, unit: 'kg', name: 'Beef' },
    'lamb': { factor: 39.2, unit: 'kg', name: 'Lamb' },
    'pork': { factor: 12.1, unit: 'kg', name: 'Pork' },
    'chicken': { factor: 6.9, unit: 'kg', name: 'Chicken' },
    'fish_farmed': { factor: 5.1, unit: 'kg', name: 'Farmed Fish' },
    'fish_wild': { factor: 3.0, unit: 'kg', name: 'Wild Caught Fish' },
    'cheese': { factor: 13.5, unit: 'kg', name: 'Cheese' },
    'milk': { factor: 1.4, unit: 'liter', name: 'Milk' },
    'eggs': { factor: 4.5, unit: 'kg', name: 'Eggs' },
    'vegetables': { factor: 0.4, unit: 'kg', name: 'Vegetables' },
    'fruits': { factor: 0.4, unit: 'kg', name: 'Fruits' },
    'grains': { factor: 1.0, unit: 'kg', name: 'Grains/Cereals' },
    'legumes': { factor: 0.8, unit: 'kg', name: 'Legumes' },
    'tofu': { factor: 3.0, unit: 'kg', name: 'Tofu' },
    'rice': { factor: 2.7, unit: 'kg', name: 'Rice' },
    'coffee': { factor: 17.0, unit: 'kg', name: 'Coffee' },
    'chocolate': { factor: 47.0, unit: 'kg', name: 'Chocolate' },
    'processed_food': { factor: 3.5, unit: 'kg', name: 'Processed Food' },
  },
  energy: {
    'electricity_avg': { factor: 0.5, unit: 'kWh', name: 'Electricity (Grid Average)' },
    'electricity_green': { factor: 0.02, unit: 'kWh', name: 'Green Electricity' },
    'natural_gas': { factor: 2.0, unit: 'm³', name: 'Natural Gas' },
    'heating_oil': { factor: 2.5, unit: 'liter', name: 'Heating Oil' },
    'coal': { factor: 2.4, unit: 'kg', name: 'Coal' },
    'wood': { factor: 0.1, unit: 'kg', name: 'Wood (Sustainable)' },
    'propane': { factor: 1.5, unit: 'liter', name: 'Propane' },
  },
  shopping: {
    'clothing_new': { factor: 15.0, unit: 'item', name: 'New Clothing Item' },
    'clothing_secondhand': { factor: 0.5, unit: 'item', name: 'Secondhand Clothing' },
    'electronics_small': { factor: 50.0, unit: 'item', name: 'Small Electronics' },
    'electronics_large': { factor: 300.0, unit: 'item', name: 'Large Electronics' },
    'furniture_new': { factor: 100.0, unit: 'item', name: 'New Furniture' },
    'furniture_used': { factor: 10.0, unit: 'item', name: 'Used Furniture' },
    'books': { factor: 2.5, unit: 'item', name: 'Books' },
    'paper': { factor: 1.0, unit: 'kg', name: 'Paper Products' },
    'plastic_goods': { factor: 3.5, unit: 'kg', name: 'Plastic Products' },
    'cosmetics': { factor: 2.0, unit: 'item', name: 'Cosmetics' },
  },
  waste: {
    'landfill': { factor: 0.5, unit: 'kg', name: 'General Waste (Landfill)' },
    'recycling_paper': { factor: 0.02, unit: 'kg', name: 'Recycled Paper' },
    'recycling_plastic': { factor: 0.04, unit: 'kg', name: 'Recycled Plastic' },
    'recycling_glass': { factor: 0.01, unit: 'kg', name: 'Recycled Glass' },
    'recycling_metal': { factor: 0.03, unit: 'kg', name: 'Recycled Metal' },
    'composting': { factor: 0.05, unit: 'kg', name: 'Composted Waste' },
    'e_waste': { factor: 2.0, unit: 'kg', name: 'Electronic Waste' },
  },
  water: {
    'tap_water': { factor: 0.0003, unit: 'liter', name: 'Tap Water' },
    'bottled_water': { factor: 0.35, unit: 'liter', name: 'Bottled Water' },
    'hot_water': { factor: 0.005, unit: 'liter', name: 'Hot Water (Heated)' },
    'shower': { factor: 0.9, unit: 'session', name: 'Shower (10 min)' },
    'bath': { factor: 2.5, unit: 'session', name: 'Bath' },
    'washing_machine': { factor: 0.6, unit: 'cycle', name: 'Washing Machine Cycle' },
    'dishwasher': { factor: 0.3, unit: 'cycle', name: 'Dishwasher Cycle' },
    'lawn_watering': { factor: 5.0, unit: 'session', name: 'Lawn Watering' },
  },
} as const;

export function calculateCarbon(input: ActivityInput): CarbonResult {
  const categoryData = EMISSION_FACTORS[input.category as keyof typeof EMISSION_FACTORS] as Record<string, { factor: number; unit: string; name: string }> | undefined;
  if (!categoryData) {
    throw new Error(`Unknown category: ${input.category}`);
  }

  const activityData = categoryData[input.activityType];
  if (!activityData) {
    throw new Error(`Unknown activity type: ${input.activityType} in category ${input.category}`);
  }

  const carbonKg = activityData.factor * input.quantity;

  return {
    carbonKg: Math.round(carbonKg * 100) / 100,
    description: `${input.quantity} ${activityData.unit} of ${activityData.name}`,
    category: input.category,
  };
}

export function getActivityTypes(category: string): string[] {
  const categoryData = EMISSION_FACTORS[category as keyof typeof EMISSION_FACTORS];
  if (!categoryData) return [];
  return Object.keys(categoryData);
}

export function getActivityInfo(category: string, activityType: string): { factor: number; unit: string; name: string } | null {
  const categoryData = EMISSION_FACTORS[category as keyof typeof EMISSION_FACTORS] as Record<string, { factor: number; unit: string; name: string }> | undefined;
  if (!categoryData) return null;
  return categoryData[activityType] || null;
}

export function getUnitForActivity(category: string, activityType: string): string {
  const info = getActivityInfo(category, activityType);
  return info?.unit || 'unit';
}

export function getEmissionFactor(category: string, activityType: string): number {
  const info = getActivityInfo(category, activityType);
  return info?.factor || 0;
}

export function getDailyAverageEmissions(): number {
  return 15.0;
}

export function getWeeklyAverageEmissions(): number {
  return getDailyAverageEmissions() * 7;
}

export function getMonthlyAverageEmissions(): number {
  return getDailyAverageEmissions() * 30;
}

export function getYearlyAverageEmissions(): number {
  return getDailyAverageEmissions() * 365;
}

export function formatCarbonValue(value: number): string {
  if (value < 1) {
    return `${(value * 1000).toFixed(0)}g CO₂`;
  } else if (value < 1000) {
    return `${value.toFixed(1)}kg CO₂`;
  } else {
    return `${(value / 1000).toFixed(2)}t CO₂`;
  }
}

export function getCarbonRating(value: number): { level: 'low' | 'medium' | 'high'; color: string; label: string } {
  const daily = getDailyAverageEmissions();
  if (value <= daily * 0.7) {
    return { level: 'low', color: 'text-carbon-low', label: 'Excellent' };
  } else if (value <= daily * 1.3) {
    return { level: 'medium', color: 'text-carbon-medium', label: 'Average' };
  } else {
    return { level: 'high', color: 'text-carbon-high', label: 'High' };
  }
}

export function getCarbonFootprintBreakdown(_dailyTotal: number) {
  const avgTransport = 3.5;
  const avgFood = 4.0;
  const avgEnergy = 3.5;
  const avgOther = 4.0;
  const total = avgTransport + avgFood + avgEnergy + avgOther;

  return {
    transport: { percentage: (avgTransport / total) * 100, avgKg: avgTransport },
    food: { percentage: (avgFood / total) * 100, avgKg: avgFood },
    energy: { percentage: (avgEnergy / total) * 100, avgKg: avgEnergy },
    other: { percentage: (avgOther / total) * 100, avgKg: avgOther },
  };
}
