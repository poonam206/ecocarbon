import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface AIInsight {
  type: 'insight' | 'diagnosis' | 'action';
  category: string;
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  carbonImpact: number;
}

interface AICoachResponse {
  insights: AIInsight[];
  generatedAt: string;
}

export function useAICoach() {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchInsights = useCallback(async (carbonData: {
    todayCarbon: number;
    weeklyCarbon: number;
    monthlyCarbon: number;
    trend: {
      weekOverWeek: number;
      monthOverMonth: number;
      classification: string;
    };
    categoryBreakdown: Record<string, { value: number; percentage: number }>;
    streak: {
      currentStreak: number;
      longestStreak: number;
    };
  }, userProfile?: { full_name?: string; carbon_goal?: number }) => {
    setLoading(true);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-sustainability-coach`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({
            carbonData,
            userProfile,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch AI insights');
      }

      const result: AICoachResponse = await response.json();
      setInsights(result.insights);
      setLastUpdated(new Date(result.generatedAt));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch insights');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearInsights = useCallback(() => {
    setInsights([]);
    setError(null);
    setLastUpdated(null);
  }, []);

  return {
    insights,
    loading,
    error,
    lastUpdated,
    fetchInsights,
    clearInsights,
  };
}
