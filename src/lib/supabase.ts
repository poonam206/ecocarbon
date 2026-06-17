import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string | null;
          avatar_url: string | null;
          carbon_goal: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          carbon_goal?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          carbon_goal?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      carbon_activities: {
        Row: {
          id: string;
          user_id: string;
          category: 'transport' | 'food' | 'energy' | 'shopping' | 'waste' | 'water';
          activity_type: string;
          carbon_value: number;
          unit: string;
          quantity: number;
          notes: string | null;
          activity_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category: 'transport' | 'food' | 'energy' | 'shopping' | 'waste' | 'water';
          activity_type: string;
          carbon_value: number;
          unit: string;
          quantity?: number;
          notes?: string | null;
          activity_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category?: 'transport' | 'food' | 'energy' | 'shopping' | 'waste' | 'water';
          activity_type?: string;
          carbon_value?: number;
          unit?: string;
          quantity?: number;
          notes?: string | null;
          activity_date?: string;
          created_at?: string;
        };
      };
      daily_summaries: {
        Row: {
          id: string;
          user_id: string;
          summary_date: string;
          total_carbon: number;
          transport_carbon: number;
          food_carbon: number;
          energy_carbon: number;
          shopping_carbon: number;
          waste_carbon: number;
          water_carbon: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          summary_date: string;
          total_carbon?: number;
          transport_carbon?: number;
          food_carbon?: number;
          energy_carbon?: number;
          shopping_carbon?: number;
          waste_carbon?: number;
          water_carbon?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          summary_date?: string;
          total_carbon?: number;
          transport_carbon?: number;
          food_carbon?: number;
          energy_carbon?: number;
          shopping_carbon?: number;
          waste_carbon?: number;
          water_carbon?: number;
          created_at?: string;
        };
      };
      achievements: {
        Row: {
          id: string;
          user_id: string;
          achievement_type: string;
          achievement_name: string;
          achievement_description: string | null;
          carbon_saved: number;
          earned_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          achievement_type: string;
          achievement_name: string;
          achievement_description?: string | null;
          carbon_saved?: number;
          earned_at?: string;
        };
      };
      challenges: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: string;
          target_carbon: number;
          duration_days: number;
          reward_points: number;
          is_active: boolean;
          created_at: string;
        };
      };
      user_challenges: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          started_at: string;
          completed_at: string | null;
          progress: number;
          is_completed: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          challenge_id: string;
          started_at?: string;
          completed_at?: string | null;
          progress?: number;
          is_completed?: boolean;
        };
        Update: {
          progress?: number;
          is_completed?: boolean;
          completed_at?: string | null;
        };
      };
      eco_tips: {
        Row: {
          id: string;
          category: string;
          tip_text: string;
          carbon_impact: number | null;
          difficulty_level: string;
          is_active: boolean;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type CarbonActivity = Database['public']['Tables']['carbon_activities']['Row'];
export type DailySummary = Database['public']['Tables']['daily_summaries']['Row'];
export type Achievement = Database['public']['Tables']['achievements']['Row'];
export type Challenge = Database['public']['Tables']['challenges']['Row'];
export type UserChallenge = Database['public']['Tables']['user_challenges']['Row'];
export type EcoTip = Database['public']['Tables']['eco_tips']['Row'];

export type CarbonCategory = CarbonActivity['category'];
