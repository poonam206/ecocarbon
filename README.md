# CarbonTrack - Personal Carbon Footprint Awareness Platform

A premium, AI-enhanced web application that helps individuals understand, track, and reduce their carbon footprint through intelligent insights, gamification, and personalized recommendations.

## Features

### AI-Powered Intelligence
- **Sustainability Coach**: Edge Function-based AI that provides personalized insights (what happened, why, what to do)
- **Predictive Impact Model**: Forecasts next 7/30 day emissions with behavioral simulations
- **Trend Analysis Engine**: Week-over-week and month-over-month classification (improving/stable/worsening)

### Core Functionality
- **Activity Tracking**: 60+ activities across 6 categories (Transport, Food, Energy, Shopping, Waste, Water)
- **Real-time Carbon Calculation**: Instant emissions calculation with scientific emission factors
- **CarbonContext**: Single source of truth for all carbon data - no duplication or mock values

### Gamification System
- **Streak Tracking**: Daily eco action streaks with best streak tracking
- **Achievement Badges**: Bronze/Silver/Gold/Platinum tier badges for milestones
- **Community Challenges**: Join challenges, track progress, earn rewards
- **Milestone Progress**: Visual progress toward personal goals

### Data Integrity
- **Equivalence Engine**: Auto-converts units (g/kg/tons), never shows NaN
- **Impact Visualization**: Shows emissions in relatable terms (trees, car miles, flights)
- **Safe Calculations**: All operations guarded against null/undefined/NaN

### Premium UX
- **Skeleton Loaders**: Smooth loading states for all data components
- **Empty State CTAs**: Clear calls-to-action when no data exists
- **WCAG Compliant**: Proper contrast, keyboard navigation, ARIA labels
- **Responsive Design**: Mobile-first with desktop optimizations
- **React.memo Optimization**: Heavy components memoized for performance

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom design system
- **Backend**: Supabase (PostgreSQL + Auth + RLS + Edge Functions)
- **AI Engine**: Supabase Edge Functions (serverless)
- **Icons**: Lucide React
- **Fonts**: Inter + Poppins (Google Fonts)

## Application Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CARBONTRACK APPLICATION                              │
│                                                                              │
│  ┌───────────────┐    ┌───────────────┐    ┌───────────────────────────┐    │
│  │   AUTH        │    │    APP        │    │      VIEWS                │    │
│  │   CONTEXT     │───▶│   WRAPPER     │───▶│  • Dashboard              │    │
│  │               │    │               │    │  • ActivityTracker        │    │
│  │ • signIn()    │    │               │    │  • Insights               │    │
│  │ • signUp()    │    │               │    │  • Achievements           │    │
│  │ • signOut()   │    │               │    │  • Settings               │    │
│  └───────────────┘    └───────────────┘    └───────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CARBON CONTEXT                                       │
│                      (Single Source of Truth)                                │
│                                                                              │
│  STATE:                                                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ activities[]        │ Raw activity data from Supabase              │    │
│  │ summaries[]         │ Daily aggregated summaries                    │    │
│  │ todayCarbon         │ Today's total (derived from summaries)        │    │
│  │ weeklyCarbon        │ 7-day total (derived from summaries)          │    │
│  │ monthlyCarbon       │ 30-day total (derived from summaries)         │    │
│  │ trend               │ ∴ Week/month comparison + classification      │    │
│  │ prediction          │ ∴ 7/30 day forecast + potential savings      │    │
│  │ streak              │ ∴ Current/longest streak data                 │    │
│  │ milestones[]        │ ∴ Achievement progress calculations           │    │
│  │ categoryBreakdown{} │ ∴ Per-category values + percentages          │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  METHODS:                                                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ addActivity(category, type, qty) → Promise<{success, carbonValue}> │    │
│  │ deleteActivity(id) → Promise<boolean>                              │    │
│  │ refresh() → Promise<void>                                           │    │
│  │ getSimulatedSavings(category, percent) → number                     │    │
│  │ formatValue(kg) → string (auto unit conversion)                    │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│    DASHBOARD     │    │    INSIGHTS       │    │  ACHIEVEMENTS    │
│                  │    │                  │    │                  │
│ • Today's stats  │    │ • Trend Analysis │    │ • Badge grid     │
│ • 7-day chart    │────│ • Predictions    │────│ • Streak display  │
│ • Category       │    │ • Simulations    │    │ • Challenge list │
│   breakdown      │    │ • Recommendations│    │ • Milestone prog │
│ • AI Insights    │    │                  │    │                  │
│ • Milestones     │    │                  │    │                  │
│ • Impact viz     │    │                  │    │                  │
└──────────────────┘    └──────────────────┘    └──────────────────┘

─────────────────────────────────────────────────────────────────────────────
                           DATA FLOW DIAGRAM
─────────────────────────────────────────────────────────────────────────────

┌─────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   USER      │    │   ACTIVITY   │    │   CARBON     │    │   SUPABASE   │
│   INPUT     │───▶│   FORM       │───▶│   CALCULATOR │───▶│   DATABASE   │
│             │    │              │    │              │    │              │
│ Category    │    │ Validation   │    │ Emission     │    │ INSERT INTO  │
│ Activity    │    │ Quantity     │    │ Factors      │    │ activities   │
│ Quantity    │    │ Notes        │    │ (60+ types)  │    │              │
└─────────────┘    └──────────────┘    └──────────────┘    └──────┬───────┘
                                                                   │
                                                                   ▼
                         ┌─────────────────────────────────────────────────┐
                         │            DAILY SUMMARY TRIGGER                │
                         │                                                 │
                         │  UPSERT daily_summaries                         │
                         │  SET total = SUM(carbon_value)                  │
                         │      transport = SUM(transport_activities)    │
                         │      food = SUM(food_activities)               │
                         │      ...                                         │
                         └─────────────────────────────────────────────────┘
                                                                   │
                                                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CARBON CONTEXT UPDATE                               │
│                                                                              │
│  1. FETCH activities + summaries from Supabase                             │
│  2. CALCULATE derived state:                                                 │
│     • todayCarbon = summary[today].total                                    │
│     • weeklyCarbon = SUM(summary[last 7 days])                              │
│     • trend = calculateTrends(summaries)                                   │
│     • prediction = calculatePredictions(summaries)                          │
│     • streak = calculateStreak(summaries, activities)                       │
│     • milestones = calculateMilestones(activities, summaries, streak)      │
│     • categoryBreakdown = {transport: {value, %}, food: {value, %}, ...}   │
│  3. TRIGGER AI Coach with updated context                                   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────────
                        AI SUSTAINABILITY ENGINE
─────────────────────────────────────────────────────────────────────────────

┌────────────────────────────────────────────────────────────────────────────┐
│                    SUPABASE EDGE FUNCTION                                  │
│                 ai-sustainability-coach                                    │
│                                                                            │
│  INPUT:                                                                    │
│  {                                                                         │
│    todayCarbon, weeklyCarbon, monthlyCarbon,                              │
│    trend: { weekOverWeek, monthOverMonth, classification },               │
│    categoryBreakdown: { transport: {value, %}, ... },                      │
│    streak: { current, longest },                                          │
│    userProfile: { name, carbon_goal }                                     │
│  }                                                                         │
│                                                                            │
│  PROCESSING:                                                               │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ 1. ANALYZE daily vs average                                          │  │
│  │ 2. IDENTIFY primary emission category                                │  │
│  │ 3. EVALUATE trend direction and magnitude                           │  │
│  │ 4. CALCULATE goal progress and trajectory                           │  │
│  │ 5. GENERATE category-specific action plans                           │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  OUTPUT: Array of Insights                                                 │
│  [                                                                         │
│    {                                                                       │
│      type: "insight" | "diagnosis" | "action",                             │
│      category: "daily" | "trend" | "goal" | "transport" | ...,           │
│      title: string,                                                        │
│      message: string,                                                      │
│      priority: "high" | "medium" | "low",                                  │
│      carbonImpact: number                                                  │
│    }                                                                       │
│  ]                                                                         │
└────────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────────
                       PREDICTIVE IMPACT MODEL
─────────────────────────────────────────────────────────────────────────────

┌────────────────────────────────────────────────────────────────────────────┐
│                    CALCULATE PREDICTIONS                                    │
│                                                                            │
│  INPUT: summaries[]                                                        │
│                                                                            │
│  1. DAILY AVERAGE                                                          │
│     avg = SUM(valid_summaries.total_carbon) / count                        │
│                                                                            │
│  2. NEXT 7 DAYS                                                            │
│     prediction = avg × 7                                                   │
│                                                                            │
│  3. NEXT 30 DAYS                                                           │
│     projection = avg × 30                                                  │
│                                                                            │
│  4. POTENTIAL SAVINGS                                                       │
│     savings = MAX(0, (avg - target_avg) × 30)                              │
│     where target_avg = daily_average × 0.7                                 │
│                                                                            │
│  SIMULATION OUTPUTS:                                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ "Reduce transport by 20%" → transport_value × 0.2 = X kg saved     │   │
│  │ "Two vegetarian days" → food_value × 0.3 = Y kg saved              │   │
│  │ "Reduce energy by 15%" → energy_value × 0.15 = Z kg saved          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────────
                         EQUIVALENCE ENGINE
─────────────────────────────────────────────────────────────────────────────

┌────────────────────────────────────────────────────────────────────────────┐
│                    UNIT CONVERSION                                          │
│                                                                            │
│  INPUT: kgCO2 (always stored in kg internally)                             │
│                                                                            │
│  RULES:                                                                    │
│  • < 1kg → convert to grams (e.g., 0.35kg → 350g)                          │
│  • 1-999kg → display as kg (e.g., 15.5kg)                                  │
│  • ≥ 1000kg → convert to tons (e.g., 1500kg → 1.5t)                        │
│                                                                            │
│  SAFETY:                                                                   │
│  • All inputs checked for null/undefined/NaN                              │
│  • Fallback to 0 with appropriate display                                  │
│  • No "NaN" or "undefined" ever shown to user                              │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────┐
│                    IMPACT VISUALIZATION                                     │
│                                                                            │
│  Convert kg CO₂ to relatable equivalents:                                  │
│                                                                            │
│  • Trees needed: kg / 21 (tree absorbs ~21kg/year)                         │
│  • Car miles: kg / 0.21 (avg car = 0.21kg/km)                              │
│  • Flight miles: kg / 0.255 (short-haul flight)                            │
│  • Hamburgers: kg / 3.5 (avg burger emissions)                             │
│  • Showers: kg / 0.9 (10-min shower)                                       │
│  • Plastic bottles: kg / 0.082 (500ml bottle)                              │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────────
                      GAMIFICATION & STREAKS
─────────────────────────────────────────────────────────────────────────────

┌────────────────────────────────────────────────────────────────────────────┐
│                    STREAK CALCULATION                                       │
│                                                                            │
│  CURRENT STREAK:                                                           │
│  1. Sort summaries by date (descending)                                   │
│  2. Start from today, count consecutive days                               │
│  3. Break on first missing day                                              │
│                                                                            │
│  LONGEST STREAK:                                                            │
│  1. Sort summaries by date (ascending)                                     │
│  2. Track consecutive runs                                                 │
│  3. Return maximum found                                                   │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────┐
│                    MILESTONE SYSTEM                                         │
│                                                                            │
│  MILESTONE TYPES:                                                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ TRACKING        │ First Step (1), Week Warrior (7), Month (30)      │   │
│  │ STREAK          │ Consistency King (7-day streak)                   │   │
│  │ REDUCTION       │ Carbon Saver (save 50kg), Eco Hero (save 500kg)   │   │
│  │ CHALLENGE       │ Challenge completion badges                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                            │
│  BADGE TIERS:                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ BRONZE    │ Beginner achievements (first activity, week tracking)   │   │
│  │ SILVER    │ Intermediate milestones (streaks, consistent tracking)   │   │
│  │ GOLD      │ Advanced achievements (significant carbon savings)       │   │
│  │ PLATINUM  │ Master level (sustained excellence)                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────────
                      DATABASE SCHEMA (SUPABASE)
─────────────────────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────────────────────┐
│                              TABLES                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  profiles                                                                   │
│  ├── id (UUID, PK)                                                          │
│  ├── user_id (UUID, FK → auth.users)                                        │
│  ├── full_name (TEXT)                                                       │
│  ├── carbon_goal (INTEGER, default 5000)                                   │
│  └── created_at, updated_at (TIMESTAMPTZ)                                   │
│                                                                              │
│  carbon_activities                                                          │
│  ├── id (UUID, PK)                                                          │
│  ├── user_id (UUID, FK → auth.users)                                        │
│  ├── category (TEXT: transport/food/energy/shopping/waste/water)           │
│  ├── activity_type (TEXT)                                                   │
│  ├── carbon_value (DECIMAL)                                                │
│  ├── quantity (DECIMAL)                                                    │
│  ├── unit (TEXT)                                                            │
│  ├── notes (TEXT, nullable)                                                 │
│  ├── activity_date (DATE)                                                  │
│  └── created_at (TIMESTAMPTZ)                                               │
│                                                                              │
│  daily_summaries                                                            │
│  ├── id (UUID, PK)                                                          │
│  ├── user_id (UUID, FK → auth.users)                                        │
│  ├── summary_date (DATE) [UNIQUE per user]                                 │
│  ├── total_carbon (DECIMAL)                                                │
│  ├── transport_carbon, food_carbon, energy_carbon, ... (DECIMAL)          │
│  └── created_at (TIMESTAMPTZ)                                               │
│                                                                              │
│  achievements                                                               │
│  ├── id (UUID, PK)                                                          │
│  ├── user_id (UUID, FK → auth.users)                                        │
│  ├── achievement_type (TEXT) [UNIQUE per user]                            │
│  ├── achievement_name (TEXT)                                               │
│  ├── achievement_description (TEXT)                                        │
│  ├── carbon_saved (DECIMAL)                                                │
│  └── earned_at (TIMESTAMPTZ)                                               │
│                                                                              │
│  challenges                                                                 │
│  ├── id (UUID, PK)                                                          │
│  ├── title, description (TEXT)                                             │
│  ├── category (TEXT)                                                        │
│  ├── target_carbon (DECIMAL)                                               │
│  ├── duration_days (INTEGER)                                               │
│  ├── reward_points (INTEGER)                                               │
│  └── is_active (BOOLEAN)                                                    │
│                                                                              │
│  user_challenges                                                            │
│  ├── id (UUID, PK)                                                          │
│  ├── user_id (UUID, FK → auth.users)                                        │
│  ├── challenge_id (UUID, FK → challenges)                                  │
│  ├── started_at (TIMESTAMPTZ)                                              │
│  ├── completed_at (TIMESTAMPTZ, nullable)                                   │
│  ├── progress (DECIMAL)                                                    │
│  └── is_completed (BOOLEAN)                                                │
│                                                                              │
│  eco_tips                                                                   │
│  ├── id (UUID, PK)                                                          │
│  ├── category (TEXT)                                                        │
│  ├── tip_text (TEXT)                                                        │
│  ├── carbon_impact (DECIMAL)                                               │
│  ├── difficulty_level (TEXT)                                                │
│  └── is_active (BOOLEAN)                                                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                    ROW LEVEL SECURITY (RLS)                                 │
│                                                                              │
│  ALL TABLES:                                                                 │
│  • RLS ENABLED                                                               │
│  • User can only access their own records                                   │
│  • No USING (true) policies - proper ownership checks                      │
│  • auth.uid() for user identification (never current_user)                 │
│                                                                              │
│  POLICY TEMPLATE:                                                            │
│  CREATE POLICY "select_own_todos" ON todos FOR SELECT                      │
│    TO authenticated USING (auth.uid() = user_id);                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Carbon Emission Factors

Comprehensive factors from scientific sources:

### Transport (kg CO₂ per km)
- Car (Diesel): 0.21 | Car (Petrol): 0.19 | Electric Car: 0.05
- Bus (Local): 0.089 | Train: 0.041 | Flight (Short): 0.255
- Bicycle/Walking: 0

### Food (kg CO₂ per kg)
- Beef: 27.0 | Lamb: 39.2 | Chicken: 6.9 | Fish: 5.1
- Vegetables: 0.4 | Fruits: 0.4 | Grains: 1.0

### Energy (kg CO₂ per unit)
- Electricity (Grid): 0.5/kWh | Green: 0.02/kWh
- Natural Gas: 2.0/m³ | Heating Oil: 2.5/liter

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account

### Installation

```bash
npm install
```

### Environment Variables (pre-configured)
```
VITE_SUPABASE_URL     # Auto-configured
VITE_SUPABASE_ANON_KEY  # Auto-configured
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx      # Main overview with AI insights
│   ├── ActivityTracker.tsx # Activity logging form
│   ├── Insights.tsx       # Trend analysis & predictions
│   ├── Achievements.tsx   # Gamification & badges
│   ├── Settings.tsx       # User preferences
│   ├── Layout.tsx         # Navigation wrapper
│   └── Auth.tsx           # Login/Signup
├── contexts/
│   ├── AuthContext.tsx    # Authentication state
│   └── CarbonContext.tsx  # SINGLE SOURCE OF TRUTH for carbon data
├── hooks/
│   ├── useCarbonData.ts   # Data fetching (deprecated by CarbonContext)
│   └── useAICoach.ts      # AI Sustainability Coach integration
├── lib/
│   ├── supabase.ts        # Supabase client
│   ├── carbonCalculations.ts # Emission factors
│   └── equivalenceEngine.ts # Unit conversion & safety
├── App.tsx
└── main.tsx
```

## Key Design Decisions

1. **CarbonContext = Single Source**: No duplicate state, no mock values, all derived
2. **Edge Functions for AI**: Never call AI from client, always server-side
3. **Real-time Calculations**: Instant feedback when logging activities
4. **Safe Math**: All calculations guarded against NaN/null/undefined
5. **Auto Unit Conversion**: g/kg/tons displayed appropriately
6. **Skeleton Loaders**: Smooth UX during data fetch
7. **Empty State CTAs**: Clear guidance when no data

## Achievement Tiers

| Tier | Emissions Range | Example Requirements |
|------|----------------|----------------------|
| Bronze | Starter | First activity, week tracking |
| Silver | Intermediate | 7-day streak, consistent tracking |
| Gold | Advanced | Significant carbon savings |
| Platinum | Master | Sustained excellence |

---

Built with care for our planet. Track your impact. Make a difference.
