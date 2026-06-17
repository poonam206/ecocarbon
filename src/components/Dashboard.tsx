import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCarbon } from '../contexts/CarbonContext';
import { useFloatingAnimation, useCountAnimation, useRipple } from '../hooks/useDraggable';
import { useAICoach, AIInsight } from '../hooks/useAICoach';
import { calculateImpactVisualization } from '../lib/equivalenceEngine';
import {
  TrendingDown,
  Activity,
  Target,
  Award,
  Leaf,
  Car,
  UtensilsCrossed,
  Zap,
  ShoppingBag,
  Trash2,
  Droplets,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Flame,
  Calendar,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Move,
  X,
  Maximize2,
  Eye,
  Globe,
  TreeDeciduous,
  Droplet,
  CloudSun,
  Wind,
  Gauge,
} from 'lucide-react';
import {
  FloatingParticles,
  CarbonOrbitVisualizer,
  AnimatedProgressRing,
  GlowingCard,
  AnimatedCounter,
  PulsingDot,
  WaveAnimation,
  RippleButton,
} from './Widgets';

interface DashboardProps {
  onNavigate: (view: string) => void;
}

const categoryConfig = {
  transport: { icon: Car, label: 'Transport', color: 'bg-blue-500', textColor: 'text-blue-600', gradient: 'from-blue-400 to-blue-600' },
  food: { icon: UtensilsCrossed, label: 'Food', color: 'bg-orange-500', textColor: 'text-orange-600', gradient: 'from-orange-400 to-orange-600' },
  energy: { icon: Zap, label: 'Energy', color: 'bg-yellow-500', textColor: 'text-yellow-600', gradient: 'from-yellow-400 to-yellow-600' },
  shopping: { icon: ShoppingBag, label: 'Shopping', color: 'bg-purple-500', textColor: 'text-purple-600', gradient: 'from-purple-400 to-purple-600' },
  waste: { icon: Trash2, label: 'Waste', color: 'bg-red-500', textColor: 'text-red-600', gradient: 'from-red-400 to-red-600' },
  water: { icon: Droplets, label: 'Water', color: 'bg-cyan-500', textColor: 'text-cyan-600', gradient: 'from-cyan-400 to-cyan-600' },
};

interface DraggableWidgetProps {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  defaultPosition?: { x: number; y: number };
  onRemove?: (id: string) => void;
  color?: string;
}

const DraggableWidget: React.FC<DraggableWidgetProps> = ({
  id,
  title,
  icon: Icon,
  children,
  defaultPosition = { x: 0, y: 0 },
  onRemove,
  color = 'primary',
}) => {
  const [position, setPosition] = useState(defaultPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const dragRef = React.useRef<HTMLDivElement>(null);
  const dragStartPos = React.useRef({ x: 0, y: 0 });
  const elementStartPos = React.useRef({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    elementStartPos.current = position;
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartPos.current.x;
      const deltaY = e.clientY - dragStartPos.current.y;
      setPosition({
        x: elementStartPos.current.x + deltaX,
        y: elementStartPos.current.y + deltaY,
      });
    };

    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const colorClasses: Record<string, string> = {
    primary: 'border-primary-200 bg-gradient-to-br from-primary-50 to-white',
    blue: 'border-blue-200 bg-gradient-to-br from-blue-50 to-white',
    amber: 'border-amber-200 bg-gradient-to-br from-amber-50 to-white',
    green: 'border-green-200 bg-gradient-to-br from-green-50 to-white',
  };

  return (
    <div
      ref={dragRef}
      className={`absolute z-20 ${isDragging ? 'shadow-2xl' : 'shadow-lg'} rounded-2xl border-2 ${colorClasses[color] || colorClasses.primary} transition-shadow cursor-grab ${isDragging ? 'cursor-grabbing' : ''}`}
      style={{
        left: position.x,
        top: position.y,
        minWidth: 280,
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100" onMouseDown={handleMouseDown}>
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-gray-400" />
          <span className="font-medium text-sm text-gray-700">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            aria-label={isMinimized ? "Expand" : "Minimize"}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" className="text-gray-400">
              {isMinimized ? <rect x="2" y="5" width="8" height="2" fill="currentColor" /> : <rect x="2" y="5" width="8" height="2" fill="currentColor" />}
            </svg>
          </button>
          {onRemove && (
            <button
              onClick={() => onRemove(id)}
              className="p-1 hover:bg-red-100 rounded text-gray-400 hover:text-red-500 transition-colors"
              aria-label="Close widget"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
      {!isMinimized && (
        <div className="p-4">
          {children}
        </div>
      )}
      <div className="absolute bottom-2 right-2 opacity-30 hover:opacity-60 transition-opacity">
        <Move className="w-4 h-4 text-gray-400" />
      </div>
    </div>
  );
};

export const Dashboard = React.memo(function Dashboard({ onNavigate }: DashboardProps) {
  const { profile } = useAuth();
  const carbon = useCarbon();
  const aiCoach = useAICoach();
  const { ripples, createRipple } = useRipple();

  const [showOrbit, setShowOrbit] = useState(true);
  const [showParticles, setShowParticles] = useState(true);
  const [hiddenWidgets, setHiddenWidgets] = useState<string[]>([]);

  useEffect(() => {
    if (!carbon.loading && carbon.summaries.length > 0) {
      aiCoach.fetchInsights(
        {
          todayCarbon: carbon.todayCarbon,
          weeklyCarbon: carbon.weeklyCarbon,
          monthlyCarbon: carbon.monthlyCarbon,
          trend: carbon.trend,
          categoryBreakdown: carbon.categoryBreakdown,
          streak: carbon.streak,
        },
        profile ? { full_name: profile.full_name || undefined, carbon_goal: profile.carbon_goal } : undefined
      );
    }
  }, [carbon.todayCarbon, carbon.weeklyCarbon, carbon.monthlyCarbon, carbon.loading, carbon.summaries.length]);

  const floatingOffset = useFloatingAnimation(0);
  const impactVisualization = useMemo(() => calculateImpactVisualization(carbon.weeklyCarbon), [carbon.weeklyCarbon]);

  const { trendIcon, trendColor, trendBg, trendLabel } = useMemo(() => {
    switch (carbon.trend.classification) {
      case 'improving': return { trendIcon: ArrowDownRight, trendColor: 'text-green-600', trendBg: 'bg-green-100', trendLabel: 'Improving' };
      case 'worsening': return { trendIcon: ArrowUpRight, trendColor: 'text-red-600', trendBg: 'bg-red-100', trendLabel: 'Rising' };
      default: return { trendIcon: Minus, trendColor: 'text-gray-600', trendBg: 'bg-gray-100', trendLabel: 'Stable' };
    }
  }, [carbon.trend.classification]);

  const TrendIcon = trendIcon;
  const dailyAverage = 15;
  const goalProgress = profile?.carbon_goal ? Math.min(100, Math.max(0, (carbon.monthlyCarbon / profile.carbon_goal) * 100)) : 0;
  const isEmpty = carbon.activities.length === 0;

  const handleRemoveWidget = useCallback((id: string) => {
    setHiddenWidgets(prev => [...prev, id]);
  }, []);

  const handleRefresh = useCallback((e: React.MouseEvent) => {
    createRipple(e);
    carbon.refresh();
  }, [carbon, createRipple]);

  if (carbon.loading) return <DashboardSkeleton />;

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 overflow-hidden">
      {showParticles && <FloatingParticles count={15} />}

      <div className="relative z-10 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl lg:text-3xl font-display font-bold text-gray-900">
                Welcome, {profile?.full_name?.split(' ')[0] || 'Eco Warrior'}
              </h1>
              <p className="text-gray-500 mt-1">Your personal carbon impact dashboard</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => setShowParticles(!showParticles)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${showParticles ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'}`}
              >
                <Sparkles className="w-4 h-4 inline mr-1" /> Particles
              </button>
              <button
                onClick={() => setShowOrbit(!showOrbit)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${showOrbit ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'}`}
              >
                <Gauge className="w-4 h-4 inline mr-1" /> Orbit
              </button>
              <RippleButton onClick={handleRefresh} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200 relative overflow-hidden">
                <RefreshCw className={`w-5 h-5 ${carbon.loading ? 'animate-spin' : ''}`} />
              </RippleButton>
              <button
                onClick={() => onNavigate('track')}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 border-2 border-primary-400/30"
              >
                <Leaf className="w-4 h-4" />
                Log Activity
              </button>
            </div>
          </header>

          {isEmpty && <EmptyStateCTA onNavigate={onNavigate} />}

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <AnimatedStatCard
                  title="Today"
                  value={carbon.todayCarbon}
                  subtitle={`Avg: ${carbon.formatValue(dailyAverage)}`}
                  icon={Activity}
                  color="primary"
                  formatValue={carbon.formatValue}
                />
                <AnimatedStatCard
                  title="This Week"
                  value={carbon.weeklyCarbon}
                  subtitle="7-day total"
                  icon={TrendingDown}
                  color="secondary"
                  formatValue={carbon.formatValue}
                />
                <AnimatedStatCard
                  title="Goal Progress"
                  value={100 - goalProgress}
                  subtitle={`${carbon.formatValue(profile?.carbon_goal || 5000)} target`}
                  icon={Target}
                  color="amber"
                  isPercentage
                  formatValue={carbon.formatValue}
                />
                <AnimatedStatCard
                  title="Streak"
                  value={carbon.streak.currentStreak}
                  subtitle={`Best: ${carbon.streak.longestStreak}`}
                  icon={Flame}
                  color="orange"
                  formatValue={carbon.formatValue}
                />
              </div>

              <GlowingCard className="p-6" glowColor="rgba(16, 185, 129, 0.15)">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary-500" />
                  Weekly Trend Visualization
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="h-48 relative">
                    <AnimatedBarChart data={carbon.trend.weeklyTrend} dailyAverage={dailyAverage} formatValue={carbon.formatValue} />
                    <div className="absolute top-0 right-0 flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 ${trendBg} ${trendColor} rounded-full text-sm font-medium`}>
                        <TrendIcon className="w-4 h-4" />
                        {trendLabel}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-center space-y-4">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-600">Week over Week</span>
                      <span className={`text-lg font-bold ${carbon.trend.weekOverWeek < 0 ? 'text-green-600' : carbon.trend.weekOverWeek > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {carbon.trend.weekOverWeek > 0 ? '+' : ''}{carbon.trend.weekOverWeek.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-600">Month over Month</span>
                      <span className={`text-lg font-bold ${carbon.trend.monthOverMonth < 0 ? 'text-green-600' : carbon.trend.monthOverMonth > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {carbon.trend.monthOverMonth > 0 ? '+' : ''}{carbon.trend.monthOverMonth.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </GlowingCard>

              <GlowingCard className="p-6" glowColor="rgba(251, 191, 36, 0.2)">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  AI Sustainability Coach
                </h2>
                {aiCoach.loading ? (
                  <div className="space-y-3">
                    <InsightSkeleton />
                    <InsightSkeleton />
                  </div>
                ) : aiCoach.insights.length > 0 ? (
                  <div className="space-y-3">
                    {aiCoach.insights.map((insight, idx) => (
                      <AnimatedInsightCard key={idx} insight={insight} delay={idx * 100} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Lightbulb className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>Track more activities for personalized insights!</p>
                  </div>
                )}
              </GlowingCard>
            </div>

            <div className="space-y-6">
              {showOrbit && (
                <GlowingCard className="p-4" glowColor="rgba(16, 185, 129, 0.25)">
                  <h3 className="font-semibold text-gray-900 mb-3 text-center">Carbon Orbit</h3>
                  <div className="flex justify-center">
                    <CarbonOrbitVisualizer />
                  </div>
                  <p className="text-center text-xs text-gray-500 mt-2">Orbits rotate based on emission intensity</p>
                </GlowingCard>
              )}

              <GlowingCard className="p-6" glowColor="rgba(59, 130, 246, 0.15)">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TreeDeciduous className="w-5 h-5 text-green-500" />
                  Weekly Impact
                </h3>
                <div className="space-y-4">
                  <ImpactRow icon={TreeDeciduous} label="Trees to offset" value={impactVisualization.treesNeeded} unit="trees" color="text-green-600" />
                  <ImpactRow icon={Car} label="Car miles" value={impactVisualization.carMiles} unit="mi" color="text-blue-600" />
                  <ImpactRow icon={CloudSun} label="Flight distance" value={impactVisualization.flightMiles} unit="mi" color="text-amber-600" />
                  <ImpactRow icon={Droplet} label="Showers equivalent" value={impactVisualization.showers} unit="showers" color="text-cyan-600" />
                </div>
              </GlowingCard>

              <GlowingCard className="p-6" glowColor="rgba(168, 85, 247, 0.15)">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-500" />
                  Goal Tracker
                </h3>
                <div className="flex justify-center mb-4">
                  <AnimatedProgressRing
                    progress={100 - goalProgress}
                    size={140}
                    strokeWidth={10}
                    color="#8b5cf6"
                    label="Complete"
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Target: {carbon.formatValue(profile?.carbon_goal || 5000)}/month</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">{carbon.formatValue(carbon.monthlyCarbon)} used</p>
                </div>
              </GlowingCard>

              <div className="bg-gradient-to-br from-primary-600 to-secondary-600 rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute inset-0 opacity-50">
                  <WaveAnimation color="white" height={200} amplitude={15} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-3">
                    <Wind className="w-5 h-5" />
                    <span className="font-medium">Predictions</span>
                  </div>
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <p className="text-sm text-primary-100">Next 7 Days</p>
                      <p className="text-2xl font-bold">{carbon.formatValue(carbon.prediction.next7Days)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-primary-100">Next 30 Days</p>
                      <p className="text-2xl font-bold">{carbon.formatValue(carbon.prediction.next30Days)}</p>
                    </div>
                  </div>
                  {carbon.prediction.potentialSavings > 0 && (
                    <p className="text-sm text-primary-100">
                      Potential savings: {carbon.formatValue(carbon.prediction.potentialSavings)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(Object.entries(categoryConfig) as [keyof typeof categoryConfig, typeof categoryConfig.transport][])
              .slice(0, 3)
              .map(([key, config], idx) => {
                const data = carbon.categoryBreakdown[key];
                const Icon = config.icon;
                const animatedValue = useCountAnimation(data?.value || 0, 1000 + idx * 200);

                return (
                  <button
                    key={key}
                    onClick={() => onNavigate('track')}
                    className="group bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 text-left relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary-500"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />
                    <div className="relative flex items-center gap-4">
                      <div className={`p-3 ${config.color} rounded-xl shadow-lg transition-transform group-hover:scale-110`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-500">{config.label}</p>
                        <p className="text-xl font-bold text-gray-900 truncate">
                          {carbon.formatValue(animatedValue)}
                        </p>
                        {data && (
                          <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${config.color} rounded-full transition-all duration-1000`}
                              style={{ width: `${Math.min(data.percentage, 100)}%` }}
                            />
                          </div>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      {!hiddenWidgets.includes('quickActions') && (
        <DraggableWidget
          id="quickActions"
          title="Quick Actions"
          icon={Zap}
          defaultPosition={{ x: window.innerWidth - 350, y: 100 }}
          onRemove={handleRemoveWidget}
          color="amber"
        >
          <div className="space-y-3">
            <button
              onClick={() => onNavigate('track')}
              className="w-full p-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Leaf className="w-4 h-4" />
              Log New Activity
            </button>
            <button
              onClick={() => onNavigate('achievements')}
              className="w-full p-3 bg-amber-100 text-amber-700 rounded-xl font-medium hover:bg-amber-200 transition-all flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" />
              View Achievements
            </button>
            <button
              onClick={() => onNavigate('insights')}
              className="w-full p-3 bg-purple-100 text-purple-700 rounded-xl font-medium hover:bg-purple-200 transition-all flex items-center justify-center gap-2"
            >
              <Lightbulb className="w-4 h-4" />
              Get Insights
            </button>
          </div>
        </DraggableWidget>
      )}
    </div>
  );
});

const AnimatedStatCard = React.memo(function AnimatedStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  isPercentage,
  formatValue,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isPercentage?: boolean;
  formatValue: (v: number) => string;
}) {
  const animatedValue = useCountAnimation(value, 800);

  const colorClasses: Record<string, { bg: string; icon: string; ring: string }> = {
    primary: { bg: 'bg-primary-100', icon: 'text-primary-600', ring: 'ring-primary-200' },
    secondary: { bg: 'bg-secondary-100', icon: 'text-secondary-600', ring: 'ring-secondary-200' },
    amber: { bg: 'bg-amber-100', icon: 'text-amber-600', ring: 'ring-amber-200' },
    orange: { bg: 'bg-orange-100', icon: 'text-orange-600', ring: 'ring-orange-200' },
  };

  const styles = colorClasses[color] || colorClasses.primary;

  return (
    <div className="relative bg-white rounded-2xl shadow-sm border border-gray-100 p-5 overflow-hidden group hover:shadow-lg transition-all hover:-translate-y-1 ring-2 ring-transparent hover:ring-2 focus-within:ring-2" style={{ '--tw-ring-color': styles.ring.replace('ring-', '') } as React.CSSProperties} tabIndex={0}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gray-100/50 to-transparent rounded-bl-full transform translate-x-6 -translate-y-6 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2 ${styles.bg} rounded-xl transition-transform group-hover:scale-110`}>
            <Icon className={`w-5 h-5 ${styles.icon}`} />
          </div>
          <PulsingDot color="#10b981" size={8} />
        </div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900">
          {isPercentage ? `${animatedValue.toFixed(0)}%` : formatValue(animatedValue)}
        </p>
        <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
      </div>
    </div>
  );
});

const AnimatedBarChart = React.memo(function AnimatedBarChart({
  data,
  dailyAverage,
  formatValue,
}: {
  data: number[];
  dailyAverage: number;
  formatValue: (v: number) => string;
}) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date().getDay();
  const maxValue = Math.max(...data, dailyAverage, 1);

  const bars = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const dayIndex = (today - 6 + i + 7) % 7;
    const value = data[i] || 0;
    const heightPercent = (value / maxValue) * 100;
    const isToday = i === data.length - 1;
    const isOverAverage = value > dailyAverage;

    return { dayIndex, heightPercent, value, isToday, isOverAverage, dayName: days[dayIndex] };
  }), [data, dailyAverage, maxValue, today]);

  return (
    <div className="h-full flex flex-col justify-end">
      <div className="flex items-end gap-2 h-36">
        {bars.map((bar, i) => (
          <div key={i} className="flex-1 flex flex-col items-center group h-full justify-end">
            <div className="relative w-full flex items-end h-full">
              <div
                className={`w-full rounded-t-lg transition-all duration-500 group-hover:brightness-110 ${
                  bar.isToday
                    ? 'bg-gradient-to-t from-primary-600 to-primary-400 shadow-lg shadow-primary-200'
                    : bar.isOverAverage
                    ? 'bg-gradient-to-t from-orange-400 to-orange-300'
                    : 'bg-gradient-to-t from-gray-300 to-gray-200 group-hover:from-primary-500 group-hover:to-primary-400'
                }`}
                style={{ height: `${Math.max(bar.heightPercent, 3)}%`, transitionDelay: `${i * 80}ms` }}
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                  {formatValue(bar.value)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-2">
        {bars.map((bar, i) => (
          <div key={i} className="flex-1 text-center">
            <span className={`text-xs ${bar.isToday ? 'font-bold text-primary-600' : 'text-gray-400'}`}>
              {bar.dayName}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

const AnimatedInsightCard = React.memo(function AnimatedInsightCard({
  insight,
  delay,
}: {
  insight: AIInsight;
  delay: number;
}) {
  const priorityStyles = {
    high: { bg: 'bg-red-50 border-red-200', icon: AlertTriangle, iconColor: 'text-red-600' },
    medium: { bg: 'bg-amber-50 border-amber-200', icon: Info, iconColor: 'text-amber-600' },
    low: { bg: 'bg-blue-50 border-blue-200', icon: CheckCircle, iconColor: 'text-blue-600' },
  };

  const style = priorityStyles[insight.priority];
  const Icon = style.icon;

  return (
    <div
      className={`flex gap-3 p-4 ${style.bg} border rounded-xl transition-all duration-500 hover:shadow-md`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <Icon className={`w-5 h-5 ${style.iconColor} flex-shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">{insight.type}</span>
          {insight.carbonImpact !== 0 && (
            <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${insight.carbonImpact < 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {insight.carbonImpact < 0 ? '' : '+'}{insight.carbonImpact.toFixed(1)}kg
            </span>
          )}
        </div>
        <h4 className="font-medium text-gray-900">{insight.title}</h4>
        <p className="text-sm text-gray-600 mt-1">{insight.message}</p>
      </div>
    </div>
  );
});

const ImpactRow = React.memo(function ImpactRow({
  icon: Icon,
  label,
  value,
  unit,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  unit: string;
  color: string;
}) {
  const animatedValue = useCountAnimation(value, 1000);

  return (
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${color}`} />
        <span className="text-gray-600">{label}</span>
      </div>
      <span className={`font-bold ${color}`}>
        {Math.round(animatedValue)} {unit}
      </span>
    </div>
  );
});

const InsightSkeleton = React.memo(function InsightSkeleton() {
  return (
    <div className="flex gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl animate-pulse">
      <div className="w-5 h-5 bg-gray-300 rounded" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-gray-300 rounded w-20" />
        <div className="h-4 bg-gray-300 rounded w-full" />
        <div className="h-3 bg-gray-300 rounded w-3/4" />
      </div>
    </div>
  );
});

const DashboardSkeleton = React.memo(function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-6 lg:p-8 animate-pulse">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-gray-200 rounded-2xl" />
          <div className="h-80 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    </div>
  );
});

const EmptyStateCTA = React.memo(function EmptyStateCTA({ onNavigate }: { onNavigate: (v: string) => void }) {
  return (
    <div className="relative bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-500 rounded-3xl p-8 text-white text-center overflow-hidden">
      <FloatingParticles count={8} />
      <div className="relative z-10">
        <Leaf className="w-20 h-20 mx-auto mb-4 opacity-90" style={{ transform: `translateY(${useFloatingAnimation(0)}px)` }} />
        <h2 className="text-3xl font-display font-bold mb-3">Begin Your Eco Journey</h2>
        <p className="text-primary-100 mb-6 max-w-md mx-auto">
          Log your first activity to start tracking your carbon footprint. Get personalized insights, predictions, and achievements!
        </p>
        <RippleButton
          onClick={() => onNavigate('track')}
          className="px-8 py-4 bg-white text-primary-600 rounded-2xl font-bold text-lg hover:bg-primary-50 transition-all shadow-2xl relative overflow-hidden"
        >
          <Leaf className="w-5 h-5 inline mr-2" />
          Start Tracking Now
        </RippleButton>
      </div>
    </div>
  );
});

export default Dashboard;
