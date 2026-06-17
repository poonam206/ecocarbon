import React, { useMemo } from 'react';
import { useCarbon } from '../contexts/CarbonContext';
import { useAuth } from '../contexts/AuthContext';
import {
  TrendingUp,
  TrendingDown,
  Lightbulb,
  Target,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  Leaf,
  Car,
  UtensilsCrossed,
  Zap,
  ShoppingBag,
  Trash2,
  Droplets,
  Sparkles,
  Calendar,
  LineChart,
  Calculator,
  Info,
  Minus,
} from 'lucide-react';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  transport: Car,
  food: UtensilsCrossed,
  energy: Zap,
  shopping: ShoppingBag,
  waste: Trash2,
  water: Droplets,
};

const categoryColors: Record<string, string> = {
  transport: 'bg-blue-500',
  food: 'bg-orange-500',
  energy: 'bg-yellow-500',
  shopping: 'bg-purple-500',
  waste: 'bg-red-500',
  water: 'bg-cyan-500',
};

export const Insights = React.memo(function Insights() {
  const carbon = useCarbon();
  const { profile } = useAuth();

  const dailyAverage = 15;

  const trendAnalysis = useMemo(() => {
    const analysis: {
      type: 'success' | 'warning' | 'info';
      title: string;
      description: string;
    }[] = [];

    if (carbon.trend.weekOverWeek < -10) {
      analysis.push({
        type: 'success',
        title: 'Outstanding Week-over-Week Improvement',
        description: `Your emissions dropped by ${Math.abs(carbon.trend.weekOverWeek).toFixed(0)}% compared to last week. This is excellent progress toward your sustainability goals.`,
      });
    } else if (carbon.trend.weekOverWeek > 10) {
      analysis.push({
        type: 'warning',
        title: 'Rising Week-over-Week Trend',
        description: `Your emissions increased by ${carbon.trend.weekOverWeek.toFixed(0)}% compared to last week. Review your activities to identify reduction opportunities.`,
      });
    }

    if (carbon.trend.monthOverMonth < -5) {
      analysis.push({
        type: 'success',
        title: 'Monthly Improvement Detected',
        description: `You've reduced your monthly footprint by ${Math.abs(carbon.trend.monthOverMonth).toFixed(0)}% compared to the previous month.`,
      });
    } else if (carbon.trend.monthOverMonth > 5) {
      analysis.push({
        type: 'warning',
        title: 'Monthly Increase Alert',
        description: `Your monthly footprint has increased by ${carbon.trend.monthOverMonth.toFixed(0)}%. Consider focusing on high-impact categories.`,
      });
    }

    const sortedCategories = Object.entries(carbon.categoryBreakdown)
      .filter(([, data]) => data.value > 0)
      .sort((a, b) => b[1].percentage - a[1].percentage);

    if (sortedCategories.length > 0 && sortedCategories[0][1].percentage > 40) {
      const [cat, data] = sortedCategories[0];
      analysis.push({
        type: 'info',
        title: `Primary Emission Source: ${cat.charAt(0).toUpperCase() + cat.slice(1)}`,
        description: `${cat.charAt(0).toUpperCase() + cat.slice(1)} accounts for ${data.percentage.toFixed(0)}% of your emissions. Small changes here will have the biggest impact.`,
      });
    }

    if (carbon.streak.currentStreak >= 7) {
      analysis.push({
        type: 'success',
        title: `${carbon.streak.currentStreak}-Day Tracking Streak!`,
        description: `Consistent tracking leads to better awareness. Keep building your streak - your longest is ${carbon.streak.longestStreak} days.`,
      });
    }

    return analysis;
  }, [carbon.trend, carbon.categoryBreakdown, carbon.streak]);

  const recommendations = useMemo(() => {
    const recs: {
      category: string;
      action: string;
      impact: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      potentialSaving: number;
    }[] = [];

    Object.entries(carbon.categoryBreakdown).forEach(([category, data]) => {
      if (data.percentage > 20 || data.value > 5) {
        switch (category) {
          case 'transport':
            recs.push({
              category,
              action: 'Use public transport or bike for one trip per day',
              impact: 'Saves up to 1.5kg CO₂ per commute',
              difficulty: 'Easy',
              potentialSaving: 1.5 * 7,
            });
            recs.push({
              category,
              action: 'Carpool to work twice a week',
              impact: 'Reduces transport emissions by 50% for those trips',
              difficulty: 'Medium',
              potentialSaving: data.value * 0.15,
            });
            break;
          case 'food':
            recs.push({
              category,
              action: 'Have one meat-free day per week',
              impact: 'Saves ~3.5kg CO₂ per meatless day',
              difficulty: 'Easy',
              potentialSaving: 3.5 * 4,
            });
            recs.push({
              category,
              action: 'Switch to local and seasonal produce',
              impact: 'Reduces food transport emissions by up to 40%',
              difficulty: 'Easy',
              potentialSaving: data.value * 0.2,
            });
            break;
          case 'energy':
            recs.push({
              category,
              action: 'Switch remaining bulbs to LED',
              impact: 'Saves 0.5kg CO₂ per bulb per year',
              difficulty: 'Easy',
              potentialSaving: 2.5,
            });
            recs.push({
              category,
              action: 'Use a programmable thermostat',
              impact: 'Saves 1.2kg CO₂ daily on heating/cooling',
              difficulty: 'Medium',
              potentialSaving: 1.2 * 30,
            });
            break;
          case 'shopping':
            recs.push({
              category,
              action: 'Buy secondhand clothing',
              impact: 'Each item saves 14.5kg of embedded carbon',
              difficulty: 'Easy',
              potentialSaving: 14.5,
            });
            break;
          case 'waste':
            recs.push({
              category,
              action: 'Start composting food waste',
              impact: 'Prevents methane emissions from landfills',
              difficulty: 'Medium',
              potentialSaving: 1.5 * 4,
            });
            break;
          case 'water':
            recs.push({
              category,
              action: 'Shorten showers by 2 minutes',
              impact: 'Saves 0.18kg CO₂ per shower from heating',
              difficulty: 'Easy',
              potentialSaving: 0.18 * 30,
            });
            break;
        }
      }
    });

    if (recs.length === 0) {
      recs.push({
        category: 'general',
        action: 'Track more activities for personalized recommendations',
        impact: 'AI will tailor advice to your patterns',
        difficulty: 'Easy',
        potentialSaving: 0,
      });
    }

    return recs.slice(0, 6);
  }, [carbon.categoryBreakdown]);

  const simulations = useMemo(() => {
    return [
      {
        label: 'Reduce transport by 20%',
        saving: carbon.getSimulatedSavings('transport', 20),
        description: 'Switch some car trips to walking, cycling, or transit',
      },
      {
        label: 'Two vegetarian days per week',
        saving: carbon.getSimulatedSavings('food', 30),
        description: 'Replace meat-based meals with plant-based options',
      },
      {
        label: 'Reduce energy use by 15%',
        saving: carbon.getSimulatedSavings('energy', 15),
        description: 'Turn off lights, use natural light, adjust thermostat',
      },
    ];
  }, [carbon]);

  const trendIcon = useMemo(() => {
    switch (carbon.trend.classification) {
      case 'improving': return TrendingDown;
      case 'worsening': return TrendingUp;
      default: return Minus;
    }
  }, [carbon.trend.classification]);

  const TrendIcon = trendIcon;

  if (carbon.loading) {
    return <InsightsSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
            <Lightbulb className="w-8 h-8 text-amber-500" aria-hidden="true" />
            AI-Powered Insights
          </h1>
          <p className="text-gray-500 mt-1">Personalized analysis and recommendations based on your data</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendIcon className={`w-5 h-5 ${carbon.trend.classification === 'improving' ? 'text-green-500' : carbon.trend.classification === 'worsening' ? 'text-red-500' : 'text-gray-500'}`} aria-hidden="true" />
                Trend Analysis
              </h2>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Week over Week</span>
                    <span className={`text-lg font-bold ${carbon.trend.weekOverWeek < 0 ? 'text-green-600' : carbon.trend.weekOverWeek > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                      {carbon.trend.weekOverWeek > 0 ? '+' : ''}{carbon.trend.weekOverWeek.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Month over Month</span>
                    <span className={`text-lg font-bold ${carbon.trend.monthOverMonth < 0 ? 'text-green-600' : carbon.trend.monthOverMonth > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                      {carbon.trend.monthOverMonth > 0 ? '+' : ''}{carbon.trend.monthOverMonth.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                carbon.trend.classification === 'improving'
                  ? 'bg-green-100 text-green-700'
                  : carbon.trend.classification === 'worsening'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-700'
              }`}>
                <TrendIcon className="w-4 h-4" aria-hidden="true" />
                Trend Status: {carbon.trend.classification.charAt(0).toUpperCase() + carbon.trend.classification.slice(1)}
              </div>
              {trendAnalysis.length > 0 && (
                <div className="mt-4 space-y-3">
                  {trendAnalysis.map((analysis, idx) => {
                    const Icon = analysis.type === 'success' ? CheckCircle : analysis.type === 'warning' ? AlertTriangle : Info;
                    const colorScheme = analysis.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' :
                                        analysis.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                                        'bg-blue-50 border-blue-200 text-blue-700';
                    return (
                      <div key={idx} className={`flex gap-3 p-3 border rounded-xl ${colorScheme}`}>
                        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <h4 className="font-medium">{analysis.title}</h4>
                          <p className="text-sm opacity-80 mt-0.5">{analysis.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary-500" aria-hidden="true" />
                Predictive Impact Model
              </h2>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl">
                  <div className="flex items-center gap-2 text-primary-600 mb-2">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span className="text-sm font-medium">Next 7 Days</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{carbon.formatValue(carbon.prediction.next7Days)}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-secondary-50 to-secondary-100 rounded-xl">
                  <div className="flex items-center gap-2 text-secondary-600 mb-2">
                    <LineChart className="w-4 h-4" aria-hidden="true" />
                    <span className="text-sm font-medium">Next 30 Days</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{carbon.formatValue(carbon.prediction.next30Days)}</p>
                </div>
              </div>

              <h3 className="font-medium text-gray-900 mb-3">Simulation: What if you made these changes?</h3>
              <div className="space-y-2">
                {simulations.map((sim, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-900">{sim.label}</p>
                      <p className="text-xs text-gray-500">{sim.description}</p>
                    </div>
                    <span className="text-green-600 font-semibold text-sm">
                      -{carbon.formatValue(sim.saving)}/mo
                    </span>
                  </div>
                ))}
              </div>

              {carbon.prediction.potentialSavings > 0 && (
                <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-green-600" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-green-800">Potential Monthly Savings</p>
                      <p className="text-sm text-green-600">
                        You could reduce your footprint by {carbon.formatValue(carbon.prediction.potentialSavings)} with behavioral changes
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-primary-500" aria-hidden="true" />
                Quick Stats
              </h3>
              <dl className="space-y-4">
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Today</dt>
                  <dd className="font-semibold text-gray-900">{carbon.formatValue(carbon.todayCarbon)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">This Week</dt>
                  <dd className="font-semibold text-gray-900">{carbon.formatValue(carbon.weeklyCarbon)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">This Month</dt>
                  <dd className="font-semibold text-gray-900">{carbon.formatValue(carbon.monthlyCarbon)}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Daily Average</dt>
                  <dd className="font-semibold text-gray-900">{carbon.formatValue(dailyAverage)}</dd>
                </div>
                <hr className="border-gray-100" />
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Activities Logged</dt>
                  <dd className="font-semibold text-gray-900">{carbon.activities.length}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Days Tracked</dt>
                  <dd className="font-semibold text-gray-900">{carbon.summaries.length}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-gray-500">Current Streak</dt>
                  <dd className="font-semibold text-gray-900">{carbon.streak.currentStreak} days</dd>
                </div>
              </dl>
            </div>

            <div className="bg-gradient-to-br from-primary-600 to-secondary-600 rounded-2xl p-6 text-white">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" aria-hidden="true" />
                Your Monthly Target
              </h3>
              <p className="text-3xl font-bold">{carbon.formatValue(profile?.carbon_goal || 5000)}</p>
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-primary-100">Progress</span>
                  <span>{carbon.formatValue(carbon.monthlyCarbon)}</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full transition-all"
                    style={{ width: `${Math.min(100 - ((carbon.monthlyCarbon / (profile?.carbon_goal || 5000)) * 100), 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" aria-hidden="true" />
            Action Recommendations
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((rec, idx) => {
              const Icon = categoryIcons[rec.category] || Leaf;
              const difficultyColors = {
                Easy: 'bg-green-100 text-green-700',
                Medium: 'bg-amber-100 text-amber-700',
                Hard: 'bg-red-100 text-red-700',
              };

              return (
                <div key={idx} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className={`p-2 ${categoryColors[rec.category] || 'bg-gray-500'} rounded-lg`}>
                      <Icon className="w-4 h-4 text-white" aria-hidden="true" />
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${difficultyColors[rec.difficulty]}`}>
                      {rec.difficulty}
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900 text-sm">{rec.action}</h4>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    {rec.impact}
                  </p>
                  {rec.potentialSaving > 0 && (
                    <p className="text-xs text-green-600 mt-2 font-medium">
                      Potential: -{rec.potentialSaving.toFixed(1)}kg/month
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

const InsightsSkeleton = React.memo(function InsightsSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-6 lg:p-8 animate-pulse">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-gray-200 rounded-2xl" />
          <div className="h-64 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    </div>
  );
});

export default Insights;
