-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  carbon_goal INTEGER DEFAULT 5000,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Carbon activities table
CREATE TABLE carbon_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('transport', 'food', 'energy', 'shopping', 'waste', 'water')),
  activity_type TEXT NOT NULL,
  carbon_value DECIMAL(10,2) NOT NULL,
  unit TEXT NOT NULL,
  quantity DECIMAL(10,2) DEFAULT 1,
  notes TEXT,
  activity_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily carbon summaries
CREATE TABLE daily_summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  summary_date DATE NOT NULL,
  total_carbon DECIMAL(10,2) DEFAULT 0,
  transport_carbon DECIMAL(10,2) DEFAULT 0,
  food_carbon DECIMAL(10,2) DEFAULT 0,
  energy_carbon DECIMAL(10,2) DEFAULT 0,
  shopping_carbon DECIMAL(10,2) DEFAULT 0,
  waste_carbon DECIMAL(10,2) DEFAULT 0,
  water_carbon DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, summary_date)
);

-- Achievements table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_type TEXT NOT NULL,
  achievement_name TEXT NOT NULL,
  achievement_description TEXT,
  carbon_saved DECIMAL(10,2) DEFAULT 0,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_type)
);

-- Challenges table
CREATE TABLE challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  target_carbon DECIMAL(10,2) NOT NULL,
  duration_days INTEGER NOT NULL,
  reward_points INTEGER DEFAULT 100,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User challenge progress
CREATE TABLE user_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  progress DECIMAL(10,2) DEFAULT 0,
  is_completed BOOLEAN DEFAULT false,
  UNIQUE(user_id, challenge_id)
);

-- Eco tips
CREATE TABLE eco_tips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  tip_text TEXT NOT NULL,
  carbon_impact DECIMAL(10,2),
  difficulty_level TEXT DEFAULT 'easy' CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_challenges ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for carbon_activities
CREATE POLICY "select_own_activities" ON carbon_activities FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_activities" ON carbon_activities FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_activities" ON carbon_activities FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_activities" ON carbon_activities FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for daily_summaries
CREATE POLICY "select_own_summaries" ON daily_summaries FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_summaries" ON daily_summaries FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_summaries" ON daily_summaries FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for achievements
CREATE POLICY "select_own_achievements" ON achievements FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_achievements" ON achievements FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- RLS Policies for user_challenges
CREATE POLICY "select_own_challenges" ON user_challenges FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_challenges" ON user_challenges FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_challenges" ON user_challenges FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Challenges and eco_tips are public read
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE eco_tips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "challenges_public_read" ON challenges FOR SELECT TO authenticated USING (true);
CREATE POLICY "eco_tips_public_read" ON eco_tips FOR SELECT TO authenticated USING (true);

-- Insert initial challenges
INSERT INTO challenges (title, description, category, target_carbon, duration_days, reward_points) VALUES
('Car-Free Week', 'Use only sustainable transport for 7 days', 'transport', 50, 7, 500),
('Meatless Monday Month', 'Go vegetarian for 4 weeks', 'food', 80, 28, 400),
('Energy Saver Challenge', 'Reduce energy consumption by 20%', 'energy', 30, 14, 300),
('Zero Waste Week', 'Produce zero landfill waste for 7 days', 'waste', 25, 7, 350),
('Water Warrior', 'Cut water usage by half', 'water', 20, 10, 250);

-- Insert eco tips
INSERT INTO eco_tips (category, tip_text, carbon_impact, difficulty_level) VALUES
('transport', 'Bike to work instead of driving', 2.6, 'medium'),
('transport', 'Use public transportation', 1.5, 'easy'),
('transport', 'Carpool with colleagues', 1.2, 'easy'),
('food', 'Go meatless one day per week', 3.5, 'easy'),
('food', 'Buy local and seasonal produce', 1.8, 'easy'),
('food', 'Reduce food waste by planning meals', 2.2, 'medium'),
('energy', 'Switch to LED light bulbs', 0.5, 'easy'),
('energy', 'Unplug devices when not in use', 0.3, 'easy'),
('energy', 'Use a programmable thermostat', 1.2, 'medium'),
('shopping', 'Bring reusable bags', 0.1, 'easy'),
('shopping', 'Buy second-hand clothing', 2.0, 'medium'),
('shopping', 'Choose products with minimal packaging', 0.8, 'easy'),
('waste', 'Start composting organic waste', 1.5, 'medium'),
('waste', 'Recycle paper and plastics', 0.9, 'easy'),
('waste', 'Avoid single-use plastics', 1.1, 'easy'),
('water', 'Take shorter showers', 0.4, 'easy'),
('water', 'Fix leaky faucets', 0.2, 'easy'),
('water', 'Use a water-efficient showerhead', 0.6, 'medium');