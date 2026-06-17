import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CarbonData {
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
  recentActivities: Array<{
    category: string;
    activity_type: string;
    carbon_value: number;
    activity_date: string;
  }>;
}

interface AIInsight {
  type: 'insight' | 'diagnosis' | 'action';
  category: string;
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  carbonImpact: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { carbonData, userProfile } = await req.json() as { carbonData: CarbonData; userProfile?: { full_name?: string; carbon_goal?: number } };

    if (!carbonData) {
      return new Response(
        JSON.stringify({ error: "Carbon data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const insights = generateAIInsights(carbonData, userProfile);

    return new Response(
      JSON.stringify({ insights, generatedAt: new Date().toISOString() }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("AI Coach error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to generate insights" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateAIInsights(data: CarbonData, profile?: { full_name?: string; carbon_goal?: number }): AIInsight[] {
  const insights: AIInsight[] = [];
  const dailyAverage = 15;
  const userName = profile?.full_name?.split(" ")[0] || "Climate Champion";

  // INSIGHT: What happened
  if (data.todayCarbon > 0) {
    const comparison = data.todayCarbon > dailyAverage ? "above" : "below";
    const percentDiff = Math.abs(((data.todayCarbon - dailyAverage) / dailyAverage) * 100);

    insights.push({
      type: "insight",
      category: "daily",
      title: `Today's Analysis`,
      message: `${userName}, your carbon footprint today is ${formatCarbon(data.todayCarbon)}, which is ${percentDiff.toFixed(0)}% ${comparison} the daily average of ${formatCarbon(dailyAverage)}. ${data.todayCarbon > dailyAverage ? "Consider exploring alternatives for high-impact activities." : "Excellent work on keeping your footprint low!"}`,
      priority: data.todayCarbon > dailyAverage * 1.3 ? "high" : "low",
      carbonImpact: data.todayCarbon - dailyAverage,
    });
  }

  // DIAGNOSIS: Why it happened
  const topCategories = Object.entries(data.categoryBreakdown)
    .filter(([, data]) => data.value > 0)
    .sort((a, b) => b[1].value - a[1].value);

  if (topCategories.length > 0) {
    const [topCategory, topData] = topCategories[0];
    const categoryNames: Record<string, string> = {
      transport: "Transportation",
      food: "Food & Diet",
      energy: "Home Energy",
      shopping: "Purchases",
      waste: "Waste",
      water: "Water Usage",
    };

    insights.push({
      type: "diagnosis",
      category: topCategory,
      title: "Primary Emission Source Identified",
      message: `${categoryNames[topCategory] || topCategory} accounts for ${topData.percentage.toFixed(0)}% of your emissions this period (${formatCarbon(topData.value)}). ${getCategorySpecificTip(topCategory, topData.percentage)}`,
      priority: topData.percentage > 40 ? "high" : "medium",
      carbonImpact: topData.value,
    });
  }

  // TREND ANALYSIS
  if (data.trend.weekOverWeek !== 0) {
    const isImproving = data.trend.classification === "improving";
    const trendScore = Math.abs(data.trend.weekOverWeek);

    insights.push({
      type: "insight",
      category: "trend",
      title: isImproving ? "Positive Momentum Detected" : "Rising Trend Alert",
      message: isImproving
        ? `Your weekly emissions decreased by ${trendScore.toFixed(0)}% compared to last week. Keep up the great work! Your sustainable choices are making a real impact.`
        : `Your weekly emissions increased by ${trendScore.toFixed(0)}%. ${
            trendScore > 20
              ? "This significant increase suggests a one-time high-impact activity. Review your recent log for unusual entries."
              : "Small fluctuations are normal. Focus on consistent low-impact choices daily."
          }`,
      priority: isImproving ? "low" : trendScore > 15 ? "high" : "medium",
      carbonImpact: isImproving ? -data.weeklyCarbon * (trendScore / 100) : data.weeklyCarbon * (trendScore / 100),
    });
  }

  // STREAK MOTIVATION
  if (data.streak.currentStreak >= 3) {
    insights.push({
      type: "insight",
      category: "engagement",
      title: "Consistency Champion",
      message: `You're on a ${data.streak.currentStreak}-day tracking streak! Consistent tracking leads to better awareness and decision-making. Your longest streak is ${data.streak.longestStreak} days.`,
      priority: "low",
      carbonImpact: 0,
    });
  }

  // ACTION: What to do next
  if (data.weeklyCarbon > dailyAverage * 7 * 0.8) {
    const recommendations = generateActionPlan(topCategories);
    recommendations.forEach((rec, idx) => {
      insights.push({
        type: "action",
        category: rec.category,
        title: `Action Plan ${idx + 1}`,
        message: rec.message,
        priority: idx === 0 ? "high" : "medium",
        carbonImpact: rec.potentialSaving,
      });
    });
  }

  // GOAL PROGRESS INSIGHT
  if (profile?.carbon_goal) {
    const goalPercent = (data.monthlyCarbon / profile.carbon_goal) * 100;
    const daysRemaining = 30 - new Date().getDate();
    const dailyAllowance = (profile.carbon_goal - data.monthlyCarbon) / Math.max(1, daysRemaining);

    insights.push({
      type: "insight",
      category: "goal",
      title: "Goal Progress Update",
      message: goalPercent > 70
        ? `You've used ${goalPercent.toFixed(0)}% of your monthly goal. To stay on target, aim for under ${formatCarbon(dailyAllowance)} per day for the rest of the month.`
        : `Great progress! You're at ${goalPercent.toFixed(0)}% of your monthly goal with room to spare.`,
      priority: goalPercent > 80 ? "high" : "low",
      carbonImpact: profile.carbon_goal - data.monthlyCarbon,
    });
  }

  return insights.slice(0, 5);
}

function generateActionPlan(
  topCategories: [string, { value: number; percentage: number }][]
): Array<{ category: string; message: string; potentialSaving: number }> {
  const actions: Array<{ category: string; message: string; potentialSaving: number }> = [];

  topCategories.slice(0, 2).forEach(([category, data]) => {
    const tips = getCategoryActionTips(category, data.value);
    tips.forEach(tip => {
      actions.push({
        category,
        message: tip.message,
        potentialSaving: tip.saving,
      });
    });
  });

  return actions;
}

function getCategoryActionTips(category: string, value: number): Array<{ message: string; saving: number }> {
  const tips: Record<string, Array<{ message: string; saving: number }>> = {
    transport: [
      { message: "Switch one car trip per day to walking, cycling, or transit. Each 10km saved = 1.9kg CO₂ reduction.", saving: 1.9 },
      { message: "Consider carpooling for your commute. Sharing rides cuts your transport emissions by 50%.", saving: value * 0.5 },
    ],
    food: [
      { message: "Try one meat-free day per week. A single vegetarian day saves 3.5kg compared to meat-based meals.", saving: 3.5 },
      { message: "Buy local, seasonal produce. This reduces food transport emissions by up to 40%.", saving: value * 0.2 },
    ],
    energy: [
      { message: "Switch to LED bulbs if you haven't yet. Each bulb saves 0.5kg CO₂ per year, plus lower bills.", saving: 2.5 },
      { message: "Set your thermostat 2°C lower in winter, 2°C higher in summer. This can save 1-2kg CO₂ daily.", saving: 1.5 },
    ],
    shopping: [
      { message: "Buy second-hand clothing instead of new. Each item saves 14.5kg of embedded carbon.", saving: 14.5 },
      { message: "Choose products with minimal or recycled packaging. Packaging accounts for 30% of product emissions.", saving: value * 0.15 },
    ],
    waste: [
      { message: "Start composting food scraps. This prevents methane emissions from landfills and creates healthy soil.", saving: 1.5 },
      { message: "Swap single-use plastics for reusables. A reusable water bottle prevents 156kg of plastic waste yearly.", saving: 0.3 },
    ],
    water: [
      { message: "Shorten your shower by 2 minutes. Each minute saved = 0.09kg CO₂ from heating water.", saving: 0.9 },
      { message: "Install a low-flow showerhead. These reduce water use by 40% without sacrificing pressure.", saving: 0.6 },
    ],
  };

  return tips[category] || [{ message: "Track your activities in this category to get personalized tips.", saving: 0 }];
}

function getCategorySpecificTip(category: string, percentage: number): string {
  const tips: Record<string, string> = {
    transport: percentage > 50
      ? "Transport is your main emission source. Prioritize walking, cycling, or public transit. Even small changes here will significantly reduce your footprint."
      : "Consider combining trips or carpooling to reduce your transport impact.",
    food: percentage > 40
      ? "Food choices have a big impact. Swapping beef for chicken or plant proteins can cut emissions by 75% per meal."
      : "Adding more plant-based meals is an easy way to reduce your food footprint.",
    energy: percentage > 35
      ? "Your energy usage is significant. Check for phantom loads (devices plugged in but not in use) and consider a smart thermostat."
      : "Small energy-saving habits add up: turn off lights in empty rooms, use natural light when possible.",
    shopping: "The carbon in products adds up quickly. Buying less, buying secondhand, and choosing durable items all help.",
    waste: "Reducing waste starts with reducing consumption. Focus on buying only what you need and composting organic waste.",
    water: "Hot water use is the main water-related emission. Shorter showers and efficient appliances make a big difference.",
  };

  return tips[category] || "Track this category for more specific recommendations.";
}

function formatCarbon(kg: number): string {
  if (kg < 1) return `${(kg * 1000).toFixed(0)}g CO₂`;
  if (kg < 1000) return `${kg.toFixed(1)}kg CO₂`;
  return `${(kg / 1000).toFixed(2)}t CO₂`;
}
