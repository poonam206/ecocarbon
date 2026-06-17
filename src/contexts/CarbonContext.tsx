import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { CarbonActivity, DailySummary } from '../lib/supabase';
import { EMISSION_FACTORS, calculateCarbon } from '../lib/carbonCalculations';
import { formatCarbonValueSmart } from '../lib/equivalenceEngine';

export interface TrendData {
  weekOverWeek: number;
  monthOverMonth: number;
  classification: 'improving' | 'stable' | 'worsening';
  weeklyTrend: number[];
  monthlyTrend: number[];
}

export interface PredictionData {
  next7Days: number;
  next30Days: number;
  projectedMonthly: number;
  potentialSavings: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null;
  streakType: 'daily_tracking' | 'low_carbon_days' | 'both';
}

export interface MilestoneData {
  id: string;
  name: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  achieved: boolean;
  achievedAt: string | null;
  category: 'tracking' | 'reduction' | 'streak' | 'challenge';
}

interface CarbonState {
  activities: CarbonActivity[];
  summaries: DailySummary[];
  todayCarbon: number;
  weeklyCarbon: number;
  monthlyCarbon: number;
  totalCarbon: number;
  trend: TrendData;
  prediction: PredictionData;
  streak: StreakData;
  milestones: MilestoneData[];
  categoryBreakdown: Record<string, { value: number; percentage: number }>;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

interface CarbonContextValue extends CarbonState {
  addActivity: (category: string, activityType: string, quantity: number, notes?: string) => Promise<{ success: boolean; carbonValue: number }>;
  deleteActivity: (id: string) => Promise<boolean>;
  refresh: () => Promise<void>;
  getSimulatedSavings: (category: string, reductionPercent: number) => number;
  formatValue: (value: number) => string;
}

const CarbonContext = createContext<CarbonContextValue | null>(null);

export function CarbonProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<CarbonState>({
    activities: [],
    summaries: [],
    todayCarbon: 0,
    weeklyCarbon: 0,
    monthlyCarbon: 0,
    totalCarbon: 0,
    trend: {
      weekOverWeek: 0,
      monthOverMonth: 0,
      classification: 'stable',
      weeklyTrend: [],
      monthlyTrend: [],
    },
    prediction: {
      next7Days: 0,
      next30Days: 0,
      projectedMonthly: 0,
      potentialSavings: 0,
    },
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: null,
      streakType: 'both',
    },
    milestones: [],
    categoryBreakdown: {},
    loading: true,
    error: null,
    lastUpdated: null,
  });

  const fetchData = useCallback(async () => {
    if (!user) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [activitiesRes, summariesRes] = await Promise.all([
        supabase
          .from('carbon_activities')
          .select('*')
          .eq('user_id', user.id)
          .order('activity_date', { ascending: false })
          .limit(100),
        supabase
          .from('daily_summaries')
          .select('*')
          .eq('user_id', user.id)
          .gte('summary_date', thirtyDaysAgo.toISOString().split('T')[0])
          .order('summary_date', { ascending: true }),
      ]);

      if (activitiesRes.error) throw activitiesRes.error;
      if (summariesRes.error) throw summariesRes.error;

      const activities = activitiesRes.data || [];
      const summaries = summariesRes.data || [];

      setState(prev => ({
        ...prev,
        activities,
        summaries,
        lastUpdated: new Date(),
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch data',
        loading: false,
      }));
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (state.summaries.length === 0 && !state.loading) {
      setState(prev => ({
        ...prev,
        todayCarbon: 0,
        weeklyCarbon: 0,
        monthlyCarbon: 0,
        totalCarbon: 0,
        trend: {
          weekOverWeek: 0,
          monthOverMonth: 0,
          classification: 'stable',
          weeklyTrend: [],
          monthlyTrend: [],
        },
        prediction: {
          next7Days: 0,
          next30Days: 0,
          projectedMonthly: 0,
          potentialSavings: 0,
        },
        streak: {
          currentStreak: 0,
          longestStreak: 0,
          lastActivityDate: null,
          streakType: 'both',
        },
        milestones: [],
        categoryBreakdown: {},
        loading: false,
      }));
      return;
    }

    if (state.summaries.length === 0) return;

    const today = new Date().toISOString().split('T')[0];
    const todaySummary = state.summaries.find(s => s.summary_date === today);
    const todayCarbon = todaySummary?.total_carbon || 0;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklySummaries = state.summaries.filter(
      s => new Date(s.summary_date) >= oneWeekAgo
    );
    const weeklyCarbon = weeklySummaries.reduce((sum, s) => sum + s.total_carbon, 0);

    const monthlyCarbon = state.summaries.reduce((sum, s) => sum + s.total_carbon, 0);
    const totalCarbon = monthlyCarbon;

    const trend = calculateTrends(state.summaries);
    const prediction = calculatePredictions(state.summaries, weeklyCarbon);
    const streak = calculateStreak(state.summaries, state.activities);
    const milestones = calculateMilestones(state.activities, state.summaries, streak);
    const categoryBreakdown = calculateCategoryBreakdown(state.summaries);

    setState(prev => ({
      ...prev,
      todayCarbon,
      weeklyCarbon,
      monthlyCarbon,
      totalCarbon,
      trend,
      prediction,
      streak,
      milestones,
      categoryBreakdown,
      loading: false,
    }));
  }, [state.summaries, state.activities, state.loading]);

  const addActivity = useCallback(async (
    category: string,
    activityType: string,
    quantity: number,
    notes?: string
  ): Promise<{ success: boolean; carbonValue: number }> => {
    if (!user) return { success: false, carbonValue: 0 };

    const result = calculateCarbon({ category, activityType, quantity, unit: 'unit' });
    const categoryData = EMISSION_FACTORS[category as keyof typeof EMISSION_FACTORS] as Record<string, { factor: number; unit: string; name: string }> | undefined;
    const activityData = categoryData?.[activityType];
    const unit = activityData?.unit || 'unit';

    const today = new Date().toISOString().split('T')[0];

    const { error } = await supabase.from('carbon_activities').insert({
      user_id: user.id,
      category,
      activity_type: activityType,
      carbon_value: result.carbonKg,
      unit,
      quantity,
      notes,
      activity_date: today,
    });

    if (error) {
      setState(prev => ({ ...prev, error: error.message }));
      return { success: false, carbonValue: 0 };
    }

    await updateDailySummary(user.id, today);
    await fetchData();

    return { success: true, carbonValue: result.carbonKg };
  }, [user, fetchData]);

  const deleteActivity = useCallback(async (id: string): Promise<boolean> => {
    const { error } = await supabase
      .from('carbon_activities')
      .delete()
      .eq('id', id);

    if (error) {
      setState(prev => ({ ...prev, error: error.message }));
      return false;
    }

    await fetchData();
    return true;
  }, [fetchData]);

  const getSimulatedSavings = useCallback((category: string, reductionPercent: number): number => {
    const categoryData = state.categoryBreakdown[category];
    if (!categoryData) return 0;
    return categoryData.value * (reductionPercent / 100);
  }, [state.categoryBreakdown]);

  const formatValue = useCallback((value: number): string => {
    return formatCarbonValueSmart(value);
  }, []);

  const value = useMemo<CarbonContextValue>(() => ({
    ...state,
    addActivity,
    deleteActivity,
    refresh: fetchData,
    getSimulatedSavings,
    formatValue,
  }), [state, addActivity, deleteActivity, fetchData, getSimulatedSavings, formatValue]);

  return <CarbonContext.Provider value={value}>{children}</CarbonContext.Provider>;
}

export function useCarbon() {
  const context = useContext(CarbonContext);
  if (!context) {
    throw new Error('useCarbon must be used within a CarbonProvider');
  }
  return context;
}

function calculateTrends(summaries: DailySummary[]): TrendData {
  if (summaries.length < 2) {
    return {
      weekOverWeek: 0,
      monthOverMonth: 0,
      classification: 'stable',
      weeklyTrend: [],
      monthlyTrend: [],
    };
  }

  const now = new Date();
  const oneWeekAgo = new Date(now);
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const twoWeeksAgo = new Date(oneWeekAgo);
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 7);

  const thisWeekSummaries = summaries.filter(
    s => new Date(s.summary_date) >= oneWeekAgo
  );
  const lastWeekSummaries = summaries.filter(
    s => new Date(s.summary_date) >= twoWeeksAgo && new Date(s.summary_date) < oneWeekAgo
  );

  const thisWeekTotal = thisWeekSummaries.reduce((sum, s) => sum + s.total_carbon, 0);
  const lastWeekTotal = lastWeekSummaries.reduce((sum, s) => sum + s.total_carbon, 0);

  const weekOverWeek = lastWeekTotal > 0
    ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100
    : 0;

  const oneMonthAgo = new Date(now);
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
  const twoMonthsAgo = new Date(oneMonthAgo);
  twoMonthsAgo.setDate(twoMonthsAgo.getDate() - 30);

  const thisMonthSummaries = summaries.filter(
    s => new Date(s.summary_date) >= oneMonthAgo
  );
  const lastMonthSummaries = summaries.filter(
    s => new Date(s.summary_date) >= twoMonthsAgo && new Date(s.summary_date) < oneMonthAgo
  );

  const thisMonthTotal = thisMonthSummaries.reduce((sum, s) => sum + s.total_carbon, 0);
  const lastMonthTotal = lastMonthSummaries.reduce((sum, s) => sum + s.total_carbon, 0);

  const monthOverMonth = lastMonthTotal > 0
    ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
    : 0;

  const weeklyTrend = thisWeekSummaries.map(s => s.total_carbon);
  const monthlyTrend = thisMonthSummaries.slice(-14).map(s => s.total_carbon);

  let classification: 'improving' | 'stable' | 'worsening' = 'stable';
  if (weekOverWeek < -5) {
    classification = 'improving';
  } else if (weekOverWeek > 5) {
    classification = 'worsening';
  }

  return {
    weekOverWeek,
    monthOverMonth,
    classification,
    weeklyTrend,
    monthlyTrend,
  };
}

function calculatePredictions(summaries: DailySummary[], _weeklyCarbon: number): PredictionData {
  if (summaries.length === 0) {
    return {
      next7Days: 0,
      next30Days: 0,
      projectedMonthly: 0,
      potentialSavings: 0,
    };
  }

  const validSummaries = summaries.filter(s => s.total_carbon > 0);
  if (validSummaries.length === 0) {
    return {
      next7Days: 0,
      next30Days: 0,
      projectedMonthly: 0,
      potentialSavings: 0,
    };
  }

  const dailyAverage = validSummaries.reduce((sum, s) => sum + s.total_carbon, 0) / validSummaries.length;

  const next7Days = dailyAverage * 7;
  const next30Days = dailyAverage * 30;
  const projectedMonthly = next30Days;

  const avgDaily = 15;
  const potentialSavings = Math.max(0, (dailyAverage - avgDaily * 0.7) * 30);

  return {
    next7Days: Math.round(next7Days * 100) / 100,
    next30Days: Math.round(next30Days * 100) / 100,
    projectedMonthly: Math.round(projectedMonthly * 100) / 100,
    potentialSavings: Math.round(potentialSavings * 100) / 100,
  };
}

function calculateStreak(summaries: DailySummary[], activities: CarbonActivity[]): StreakData {
  if (summaries.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: null,
      streakType: 'both',
    };
  }

  const sortedSummaries = [...summaries].sort(
    (a, b) => new Date(b.summary_date).getTime() - new Date(a.summary_date).getTime()
  );

  let currentStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedSummaries.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    const expectedDateStr = expectedDate.toISOString().split('T')[0];

    const hasActivity = sortedSummaries.some(s => s.summary_date === expectedDateStr);
    if (hasActivity) {
      currentStreak++;
    } else if (i > 0) {
      break;
    }
  }

  let longestStreak = currentStreak;
  let tempStreak = 0;
  const dateStrings = sortedSummaries.map(s => s.summary_date).sort();

  for (let i = 0; i < dateStrings.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prevDate = new Date(dateStrings[i - 1]);
      const currDate = new Date(dateStrings[i]);
      const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
  }

  const lastActivityDate = activities.length > 0
    ? activities[0].activity_date
    : null;

  return {
    currentStreak,
    longestStreak,
    lastActivityDate,
    streakType: 'both',
  };
}

function calculateMilestones(
  activities: CarbonActivity[],
  summaries: DailySummary[],
  streak: StreakData
): MilestoneData[] {
  const totalActivities = activities.length;
  const totalCarbon = summaries.reduce((sum, s) => sum + s.total_carbon, 0);
  const daysTracked = summaries.length;

  const milestones: MilestoneData[] = [
    {
      id: 'first_activity',
      name: 'First Steps',
      description: 'Log your first carbon activity',
      target: 1,
      current: totalActivities,
      unit: 'activities',
      achieved: totalActivities >= 1,
      achievedAt: activities.length > 0 ? activities[activities.length - 1].created_at : null,
      category: 'tracking',
    },
    {
      id: 'week_tracker',
      name: 'Week Warrior',
      description: 'Track your footprint for 7 days',
      target: 7,
      current: daysTracked,
      unit: 'days',
      achieved: daysTracked >= 7,
      achievedAt: summaries.length >= 7 ? summaries[6].summary_date : null,
      category: 'streak',
    },
    {
      id: 'month_tracker',
      name: 'Month Master',
      description: 'Track for 30 consecutive days',
      target: 30,
      current: streak.longestStreak,
      unit: 'days',
      achieved: streak.longestStreak >= 30,
      achievedAt: null,
      category: 'streak',
    },
    {
      id: 'carbon_saver_50',
      name: 'Carbon Saver',
      description: 'Save 50kg of CO₂ from average',
      target: 50,
      current: Math.max(0, 15 * 30 - totalCarbon),
      unit: 'kg CO₂',
      achieved: Math.max(0, 15 * 30 - totalCarbon) >= 50,
      achievedAt: null,
      category: 'reduction',
    },
    {
      id: 'streak_7',
      name: 'Consistency King',
      description: 'Maintain a 7-day tracking streak',
      target: 7,
      current: streak.currentStreak,
      unit: 'day streak',
      achieved: streak.currentStreak >= 7,
      achievedAt: null,
      category: 'streak',
    },
    {
      id: 'activities_50',
      name: 'Data Champion',
      description: 'Log 50 carbon activities',
      target: 50,
      current: totalActivities,
      unit: 'activities',
      achieved: totalActivities >= 50,
      achievedAt: null,
      category: 'tracking',
    },
  ];

  return milestones;
}

function calculateCategoryBreakdown(
  summaries: DailySummary[]
): Record<string, { value: number; percentage: number }> {
  const totals = {
    transport: 0,
    food: 0,
    energy: 0,
    shopping: 0,
    waste: 0,
    water: 0,
  };

  summaries.forEach(s => {
    totals.transport += s.transport_carbon || 0;
    totals.food += s.food_carbon || 0;
    totals.energy += s.energy_carbon || 0;
    totals.shopping += s.shopping_carbon || 0;
    totals.waste += s.waste_carbon || 0;
    totals.water += s.water_carbon || 0;
  });

  const total = Object.values(totals).reduce((a, b) => a + b, 0);

  const breakdown: Record<string, { value: number; percentage: number }> = {};
  Object.entries(totals).forEach(([key, value]) => {
    breakdown[key] = {
      value,
      percentage: total > 0 ? (value / total) * 100 : 0,
    };
  });

  return breakdown;
}

async function updateDailySummary(userId: string, date: string) {
  const { data: dayActivities } = await supabase
    .from('carbon_activities')
    .select('*')
    .eq('user_id', userId)
    .eq('activity_date', date);

  if (!dayActivities) return;

  const summary = {
    transport: 0,
    food: 0,
    energy: 0,
    shopping: 0,
    waste: 0,
    water: 0,
  };

  dayActivities.forEach((activity) => {
    summary[activity.category as keyof typeof summary] += activity.carbon_value;
  });

  const total = Object.values(summary).reduce((a, b) => a + b, 0);

  await supabase.from('daily_summaries').upsert({
    user_id: userId,
    summary_date: date,
    total_carbon: total,
    transport_carbon: summary.transport,
    food_carbon: summary.food,
    energy_carbon: summary.energy,
    shopping_carbon: summary.shopping,
    waste_carbon: summary.waste,
    water_carbon: summary.water,
  }, { onConflict: 'user_id,summary_date' });
}
