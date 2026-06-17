import React, { useMemo, useEffect, useState } from 'react';
import { useCarbon } from '../contexts/CarbonContext';
import { supabase } from '../lib/supabase';
import {
  Award,
  Trophy,
  Star,
  Target,
  Flame,
  Crown,
  Medal,
  Zap,
  Leaf,
  CheckCircle,
  Lock,
  Sparkles,
  Loader2,
} from 'lucide-react';

interface AchievementsProps {
  onNavigate: (view: string) => void;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  target_carbon: number;
  duration_days: number;
  reward_points: number;
  is_active: boolean;
}

interface UserChallenge {
  id: string;
  challenge_id: string;
  started_at: string;
  completed_at: string | null;
  progress: number;
  is_completed: boolean;
}

export const Achievements = React.memo(function Achievements({ onNavigate }: AchievementsProps) {
  const carbon = useCarbon();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);

  useEffect(() => {
    const fetchChallenges = async () => {
      const [challengesRes, userChallengesRes] = await Promise.all([
        supabase.from('challenges').select('*').eq('is_active', true),
        supabase.from('user_challenges').select('*'),
      ]);

      if (challengesRes.data) setChallenges(challengesRes.data);
      if (userChallengesRes.data) setUserChallenges(userChallengesRes.data);
      setLoading(false);
    };

    fetchChallenges();
  }, []);

  const handleJoinChallenge = async (challengeId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setJoining(challengeId);
    const { error } = await supabase.from('user_challenges').insert({
      user_id: user.id,
      challenge_id: challengeId,
    });

    if (!error) {
      const { data } = await supabase.from('user_challenges').select('*');
      if (data) setUserChallenges(data);
    }
    setJoining(null);
  };

  const stats = useMemo(() => {
    const achieved = carbon.milestones.filter(m => m.achieved);
    const points = Math.round(achieved.reduce((sum, m) => sum + m.target * 10, 0));
    const carbonSaved = achieved.reduce((sum, m) => sum + (m.target - m.current) * 0.5, 0);

    return {
      achieved: achieved.length,
      total: carbon.milestones.length,
      points,
      carbonSaved,
    };
  }, [carbon.milestones]);

  const badges = useMemo(() => {
    const badgeDefs = [
      { type: 'first_activity', name: 'First Steps', description: 'Log your first carbon activity', icon: Leaf, tier: 'bronze' },
      { type: 'week_tracker', name: 'Week Warrior', description: 'Track for 7 consecutive days', icon: Flame, tier: 'bronze' },
      { type: 'streak_7', name: 'Consistency King', description: 'Maintain a 7-day streak', icon: Star, tier: 'silver' },
      { type: 'month_tracker', name: 'Month Master', description: 'Track for 30 days', icon: Crown, tier: 'silver' },
      { type: 'carbon_saver_50', name: 'Carbon Saver', description: 'Save 50kg below average', icon: Medal, tier: 'gold' },
      { type: 'activities_50', name: 'Data Champion', description: 'Log 50 activities', icon: Target, tier: 'gold' },
      { type: 'eco_hero', name: 'Eco Hero', description: 'Maintain low footprint for a month', icon: Trophy, tier: 'platinum' },
    ];

    return badgeDefs.map(badge => {
      const milestone = carbon.milestones.find(m => m.id === badge.type);
      const achieved = milestone?.achieved || false;
      const progress = milestone ? (milestone.current / milestone.target) * 100 : 0;

      return {
        ...badge,
        achieved,
        progress: Math.min(progress, 100),
        achievedAt: milestone?.achievedAt || null,
      };
    });
  }, [carbon.milestones]);

  const weeklyProgress = useMemo(() => {
    const weekGoals = [
      { label: 'Low Carbon Days', current: carbon.milestones.find(m => m.id === 'low_carbon_days')?.current || 0, target: 5, unit: 'days' },
      { label: 'Activities Logged', current: Math.round(carbon.weeklyCarbon / 2), target: 10, unit: 'activities' },
      { label: 'Tracking Days', current: Math.min(carbon.streak.currentStreak, 7), target: 7, unit: 'days' },
    ];

    return weekGoals.map(g => ({
      ...g,
      percent: (g.current / g.target) * 100,
      completed: g.current >= g.target,
    }));
  }, [carbon, carbon.streak, carbon.milestones]);

  const tierColors: Record<string, { bg: string; ring: string; glow: string }> = {
    bronze: { bg: 'bg-amber-600', ring: 'ring-amber-400', glow: 'bg-amber-500/20' },
    silver: { bg: 'bg-gray-400', ring: 'ring-gray-300', glow: 'bg-gray-300/20' },
    gold: { bg: 'bg-yellow-500', ring: 'ring-yellow-400', glow: 'bg-yellow-400/20' },
    platinum: { bg: 'bg-gradient-to-br from-cyan-400 to-blue-500', ring: 'ring-cyan-400', glow: 'bg-cyan-400/20' },
  };

  if (carbon.loading) {
    return <AchievementsSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
            <Award className="w-8 h-8 text-amber-500" aria-hidden="true" />
            Achievements & Challenges
          </h1>
          <p className="text-gray-500 mt-1">Track your progress and earn badges for sustainable actions</p>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/20 rounded-xl">
                <Trophy className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-primary-100 text-sm">Earned</p>
                <p className="text-2xl font-bold">{stats.achieved}</p>
              </div>
            </div>
            <p className="text-primary-100 text-sm">{stats.total - stats.achieved} remaining</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-amber-100 rounded-xl">
                <Star className="w-6 h-6 text-amber-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Points</p>
                <p className="text-2xl font-bold text-gray-900">{stats.points.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-100 rounded-xl">
                <Leaf className="w-6 h-6 text-green-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">CO₂ Saved</p>
                <p className="text-2xl font-bold text-gray-900">{carbon.formatValue(stats.carbonSaved)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-orange-100 rounded-xl">
                <Flame className="w-6 h-6 text-orange-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Streak</p>
                <p className="text-2xl font-bold text-gray-900">{carbon.streak.currentStreak}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400">Best: {carbon.streak.longestStreak} days</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Medal className="w-5 h-5 text-amber-500" aria-hidden="true" />
                Badges
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" role="list" aria-label="Achievement badges">
                {badges.map((badge) => {
                  const Icon = badge.icon;
                  const tierStyle = tierColors[badge.tier] || tierColors.bronze;
                  const isLocked = !badge.achieved;

                  return (
                    <article
                      key={badge.type}
                      className={`relative p-4 rounded-xl border-2 transition-all ${
                        badge.achieved
                          ? 'border-primary-500 bg-primary-50 shadow-lg'
                          : 'border-gray-200 bg-gray-50 opacity-75'
                      }`}
                      role="listitem"
                    >
                      {badge.achieved && (
                        <div className={`absolute -top-1 -right-1 w-4 h-4 ${tierStyle.bg} rounded-full ring-2 ${tierStyle.ring}`} role="presentation" />
                      )}
                      <div className="flex flex-col items-center text-center">
                        <div className={`p-3 rounded-xl mb-3 ${badge.achieved ? tierStyle.bg : 'bg-gray-200'} text-white`}>
                          {isLocked ? (
                            <Lock className="w-6 h-6 text-gray-500" aria-hidden="true" />
                          ) : (
                            <Icon className="w-6 h-6" aria-hidden="true" />
                          )}
                        </div>
                        <h3 className="font-semibold text-gray-900 text-sm">{badge.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">{badge.description}</p>
                        {isLocked && badge.progress > 0 && (
                          <div className="w-full mt-2">
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                              <span>{Math.round(badge.progress)}%</span>
                            </div>
                            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden" role="progressbar" aria-valuenow={badge.progress} aria-valuemin={0} aria-valuemax={100}>
                              <div
                                className="h-full bg-primary-500 rounded-full"
                                style={{ width: `${badge.progress}%` }}
                              />
                            </div>
                          </div>
                        )}
                        {badge.achieved && (
                          <div className="mt-2 text-xs text-green-600 flex items-center gap-1 font-medium">
                            <CheckCircle className="w-3 h-3" aria-hidden="true" />
                            Earned
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary-500" aria-hidden="true" />
                Weekly Goals
              </h3>
              <div className="space-y-3">
                {weeklyProgress.map((goal, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{goal.label}</span>
                      <span className={`font-medium ${goal.completed ? 'text-green-600' : 'text-gray-900'}`}>
                        {goal.current}/{goal.target} {goal.unit}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${goal.completed ? 'bg-green-500' : 'bg-primary-500'} rounded-full transition-all`}
                        style={{ width: `${Math.min(goal.percent, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
                <span className="font-medium">Next Badge</span>
              </div>
              {(() => {
                const nextBadge = badges.find(b => !b.achieved);
                if (!nextBadge) {
                  return <p className="text-amber-100">All badges earned! You're a true Eco Hero!</p>;
                }
                return (
                  <div>
                    <h3 className="text-xl font-bold mb-1">{nextBadge.name}</h3>
                    <p className="text-amber-100">{Math.round(nextBadge.progress)}% complete</p>
                    <p className="text-sm text-amber-100 mt-2">{nextBadge.description}</p>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" aria-hidden="true" />
            Active Challenges
          </h2>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {challenges.map((challenge) => {
                const userChallenge = userChallenges.find(uc => uc.challenge_id === challenge.id);
                const isJoined = !!userChallenge;
                const isCompleted = userChallenge?.is_completed;
                const progressPercent = userChallenge ? Math.min((userChallenge.progress / challenge.target_carbon) * 100, 100) : 0;
                const isJoining = joining === challenge.id;

                return (
                  <article
                    key={challenge.id}
                    className={`p-5 rounded-xl border-2 ${
                      isCompleted
                        ? 'border-green-500 bg-green-50'
                        : isJoined
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-2 rounded-lg ${isJoined ? 'bg-primary-100' : 'bg-gray-100'}`}>
                        <Target className={`w-5 h-5 ${isJoined ? 'text-primary-600' : 'text-gray-500'}`} aria-hidden="true" />
                      </div>
                      <span className="text-xs font-medium px-2 py-1 bg-amber-100 text-amber-700 rounded-full">
                        +{challenge.reward_points} pts
                      </span>
                    </div>

                    <h3 className="font-semibold text-gray-900">{challenge.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{challenge.description}</p>

                    <p className="text-xs text-gray-400 mt-2">
                      Save {challenge.target_carbon}kg in {challenge.duration_days} days
                    </p>

                    {isJoined && !isCompleted && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{(userChallenge?.progress || 0).toFixed(1)}/{challenge.target_carbon}kg</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
                          <div
                            className="h-full bg-primary-500 rounded-full transition-all"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="mt-3 flex items-center gap-2 text-green-600 font-medium text-sm">
                        <CheckCircle className="w-4 h-4" aria-hidden="true" />
                        Completed!
                      </div>
                    )}

                    {!isJoined && (
                      <button
                        onClick={() => handleJoinChallenge(challenge.id)}
                        disabled={isJoining}
                        className="mt-3 w-full py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                      >
                        {isJoining ? (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <>
                            <Zap className="w-4 h-4" aria-hidden="true" />
                            Join Challenge
                          </>
                        )}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-secondary-600 to-cyan-600 rounded-2xl p-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-6 h-6" aria-hidden="true" />
                <span className="font-medium">Your Impact</span>
              </div>
              <h3 className="text-2xl font-bold">{carbon.formatValue(carbon.totalCarbon)} Total Tracked</h3>
              <p className="text-secondary-100 mt-1">
                Every action counts. Keep building your eco legacy!
              </p>
            </div>
            <button
              onClick={() => onNavigate('track')}
              className="px-5 py-2.5 bg-white text-secondary-600 rounded-xl font-medium hover:bg-secondary-50 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-secondary-600"
            >
              Track More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

const AchievementsSkeleton = React.memo(function AchievementsSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-6 lg:p-8 animate-pulse">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-gray-200 rounded-2xl" />
          <div className="h-64 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    </div>
  );
});

export default Achievements;
