import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CarbonActivity, DailySummary, Achievement, Challenge, UserChallenge, EcoTip } from '../lib/supabase';
import { calculateCarbon, EMISSION_FACTORS } from '../lib/carbonCalculations';

export function useCarbonActivities() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<CarbonActivity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = useCallback(async (limit = 50) => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('carbon_activities')
      .select('*')
      .eq('user_id', user.id)
      .order('activity_date', { ascending: false })
      .limit(limit);
    if (!error && data) {
      setActivities(data);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const addActivity = async (
    category: CarbonActivity['category'],
    activityType: string,
    quantity: number
  ): Promise<{ success: boolean; carbonValue: number }> => {
    if (!user) return { success: false, carbonValue: 0 };

    const result = calculateCarbon({ category, activityType, quantity, unit: 'unit' });
    const unit = getUnitForActivity(category, activityType);

    const { error } = await supabase.from('carbon_activities').insert({
      user_id: user.id,
      category,
      activity_type: activityType,
      carbon_value: result.carbonKg,
      unit,
      quantity,
      activity_date: new Date().toISOString().split('T')[0],
    });

    if (!error) {
      await fetchActivities();
      await saveDailySummary();
      return { success: true, carbonValue: result.carbonKg };
    }
    return { success: false, carbonValue: 0 };
  };

  const deleteActivity = async (id: string): Promise<boolean> => {
    const { error } = await supabase
      .from('carbon_activities')
      .delete()
      .eq('id', id);
    if (!error) {
      await fetchActivities();
      return true;
    }
    return false;
  };

  return { activities, loading, addActivity, deleteActivity, refetch: fetchActivities };
}

function getUnitForActivity(category: string, activityType: string): string {
  const categoryData = EMISSION_FACTORS[category as keyof typeof EMISSION_FACTORS] as Record<string, { factor: number; unit: string; name: string }> | undefined;
  if (!categoryData) return 'unit';
  const activityData = categoryData[activityType];
  return activityData?.unit || 'unit';
}

async function saveDailySummary() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const today = new Date().toISOString().split('T')[0];

  const { data: todayActivities } = await supabase
    .from('carbon_activities')
    .select('*')
    .eq('user_id', user.id)
    .eq('activity_date', today);

  if (!todayActivities || todayActivities.length === 0) {
    await supabase.from('daily_summaries').upsert({
      user_id: user.id,
      summary_date: today,
      total_carbon: 0,
    }, { onConflict: 'user_id,summary_date' });
    return;
  }

  const summary = {
    transport: 0,
    food: 0,
    energy: 0,
    shopping: 0,
    waste: 0,
    water: 0,
  };

  todayActivities.forEach((activity) => {
    summary[activity.category as keyof typeof summary] += activity.carbon_value;
  });

  const total = Object.values(summary).reduce((a, b) => a + b, 0);

  await supabase.from('daily_summaries').upsert({
    user_id: user.id,
    summary_date: today,
    total_carbon: total,
    transport_carbon: summary.transport,
    food_carbon: summary.food,
    energy_carbon: summary.energy,
    shopping_carbon: summary.shopping,
    waste_carbon: summary.waste,
    water_carbon: summary.water,
  }, { onConflict: 'user_id,summary_date' });
}

export function useDailySummaries(days = 30) {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState<DailySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummaries = async () => {
      if (!user) return;
      setLoading(true);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data, error } = await supabase
        .from('daily_summaries')
        .select('*')
        .eq('user_id', user.id)
        .gte('summary_date', startDate.toISOString().split('T')[0])
        .order('summary_date', { ascending: true });

      if (!error && data) {
        setSummaries(data);
      }
      setLoading(false);
    };

    fetchSummaries();
  }, [user, days]);

  return { summaries, loading };
}

export function useCarbonStats() {
  const { summaries, loading } = useDailySummaries(30);

  const getStats = useCallback(() => {
    if (summaries.length === 0) {
      return {
        today: 0,
        weeklyAverage: 0,
        monthlyAverage: 0,
        total: 0,
        trend: 0,
      };
    }

    const today = new Date().toISOString().split('T')[0];
    const todaySummary = summaries.find((s) => s.summary_date === today);
    const todayCarbon = todaySummary?.total_carbon || 0;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklySummaries = summaries.filter(
      (s) => new Date(s.summary_date) >= oneWeekAgo
    );
    const weeklyTotal = weeklySummaries.reduce((sum, s) => sum + s.total_carbon, 0);
    const weeklyAverage = weeklySummaries.length > 0
      ? weeklyTotal / weeklySummaries.length
      : 0;

    const monthlyTotal = summaries.reduce((sum, s) => sum + s.total_carbon, 0);
    const monthlyAverage = summaries.length > 0
      ? monthlyTotal / summaries.length
      : 0;

    const total = summaries.reduce((sum, s) => sum + s.total_carbon, 0);

    const lastWeek = summaries.slice(-7);
    const previousWeek = summaries.slice(-14, -7);
    const trend = previousWeek.length > 0
      ? ((lastWeek.reduce((s, a) => s + a.total_carbon, 0) / lastWeek.length) -
         (previousWeek.reduce((s, a) => s + a.total_carbon, 0) / previousWeek.length))
      : 0;

    return {
      today: todayCarbon,
      weeklyAverage,
      monthlyAverage,
      total,
      trend,
    };
  }, [summaries]);

  return { ...getStats(), loading };
}

export function useAchievements() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .eq('user_id', user.id)
        .order('earned_at', { ascending: false });
      if (!error && data) {
        setAchievements(data);
      }
      setLoading(false);
    };

    fetchAchievements();
  }, [user]);

  const checkAchievements = async () => {
    if (!user) return;

    const { data: summaries } = await supabase
      .from('daily_summaries')
      .select('*')
      .eq('user_id', user.id);

    if (!summaries || summaries.length === 0) return;

    const totalCarbon = summaries.reduce((sum, s) => sum + s.total_carbon, 0);
    const daysTracked = summaries.length;

    const achievementDefs = [
      { type: 'first_activity', name: 'Getting Started', description: 'Log your first carbon footprint first steps', condition: daysTracked >= 1, saved: 0 },
      { type: 'week_tracker', name: 'Week Tracker', description: 'Track your footprint for 7 days', condition: daysTracked >= 7, saved: 5 },
      { type: 'month_tracker', name: 'Month Master', description: 'Track your footprint for 30 days', condition: daysTracked >= 30, saved: 15 },
      { type: 'carbon_saver_100', name: 'Carbon Saver', description: 'Save 100kg of CO₂', condition: totalCarbon <= 100 * 30, saved: 100 },
      { type: 'eco_hero_500', name: 'Eco Hero', description: 'Save 500kg of CO₂', condition: totalCarbon <= 500 * 30, saved: 500 },
    ];

    for (const achievement of achievementDefs) {
      if (achievement.condition) {
        const { data: existing } = await supabase
          .from('achievements')
          .select('id')
          .eq('user_id', user.id)
          .eq('achievement_type', achievement.type)
          .maybeSingle();

        if (!existing) {
          await supabase.from('achievements').insert({
            user_id: user.id,
            achievement_type: achievement.type,
            achievement_name: achievement.name,
            achievement_description: achievement.description,
            carbon_saved: achievement.saved,
          });
        }
      }
    }

    const { data } = await supabase
      .from('achievements')
      .select('*')
      .eq('user_id', user.id)
      .order('earned_at', { ascending: false });

    if (data) setAchievements(data);
  };

  return { achievements, loading, checkAchievements };
}

export function useChallenges() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);

      const { data: challengesData } = await supabase
        .from('challenges')
        .select('*')
        .eq('is_active', true);

      const { data: userChallengesData } = await supabase
        .from('user_challenges')
        .select('*')
        .eq('user_id', user.id);

      if (challengesData) setChallenges(challengesData);
      if (userChallengesData) setUserChallenges(userChallengesData);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const joinChallenge = async (challengeId: string): Promise<boolean> => {
    if (!user) return false;

    const { error } = await supabase.from('user_challenges').insert({
      user_id: user.id,
      challenge_id: challengeId,
    });

    if (!error) {
      const { data } = await supabase
        .from('user_challenges')
        .select('*')
        .eq('user_id', user.id);
      if (data) setUserChallenges(data);
      return true;
    }
    return false;
  };

  return { challenges, userChallenges, loading, joinChallenge };
}

export function useEcoTips(category?: string) {
  const [tips, setTips] = useState<EcoTip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTips = async () => {
      setLoading(true);
      let query = supabase.from('eco_tips').select('*').eq('is_active', true);
      if (category) {
        query = query.eq('category', category);
      }
      const { data, error } = await query;
      if (!error && data) {
        setTips(data);
      }
      setLoading(false);
    };

    fetchTips();
  }, [category]);

  return { tips, loading };
}

export function useCategoryBreakdown() {
  const { summaries } = useDailySummaries(30);

  const breakdown = {
    transport: 0,
    food: 0,
    energy: 0,
    shopping: 0,
    waste: 0,
    water: 0,
  };

  summaries.forEach((s) => {
    breakdown.transport += s.transport_carbon || 0;
    breakdown.food += s.food_carbon || 0;
    breakdown.energy += s.energy_carbon || 0;
    breakdown.shopping += s.shopping_carbon || 0;
    breakdown.waste += s.waste_carbon || 0;
    breakdown.water += s.water_carbon || 0;
  });

  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

  return {
    breakdown,
    total,
    percentages: {
      transport: total > 0 ? (breakdown.transport / total) * 100 : 0,
      food: total > 0 ? (breakdown.food / total) * 100 : 0,
      energy: total > 0 ? (breakdown.energy / total) * 100 : 0,
      shopping: total > 0 ? (breakdown.shopping / total) * 100 : 0,
      waste: total > 0 ? (breakdown.waste / total) * 100 : 0,
      water: total > 0 ? (breakdown.water / total) * 100 : 0,
    },
  };
}
