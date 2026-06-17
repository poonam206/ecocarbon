import React, { useState, useCallback, useMemo } from 'react';
import { useCarbon } from '../contexts/CarbonContext';
import { EMISSION_FACTORS } from '../lib/carbonCalculations';
import { formatCarbonValueSmart } from '../lib/equivalenceEngine';
import { CarbonCategory } from '../lib/supabase';
import {
  Car,
  UtensilsCrossed,
  Zap,
  ShoppingBag,
  Trash2,
  Droplets,
  Plus,
  Trash,
  ChevronDown,
  Leaf,
  AlertCircle,
  Check,
  Loader2,
  Sparkles,
  Info,
} from 'lucide-react';

interface ActivityTrackerProps {
  onNavigate: (view: string) => void;
}

const categoryConfig = {
  transport: { icon: Car, label: 'Transport', color: 'bg-blue-500', textColor: 'text-blue-600', bgColor: 'bg-blue-50' },
  food: { icon: UtensilsCrossed, label: 'Food', color: 'bg-orange-500', textColor: 'text-orange-600', bgColor: 'bg-orange-50' },
  energy: { icon: Zap, label: 'Energy', color: 'bg-yellow-500', textColor: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  shopping: { icon: ShoppingBag, label: 'Shopping', color: 'bg-purple-500', textColor: 'text-purple-600', bgColor: 'bg-purple-50' },
  waste: { icon: Trash2, label: 'Waste', color: 'bg-red-500', textColor: 'text-red-600', bgColor: 'bg-red-50' },
  water: { icon: Droplets, label: 'Water', color: 'bg-cyan-500', textColor: 'text-cyan-600', bgColor: 'bg-cyan-50' },
};

interface EcoTip {
  category: string;
  tip: string;
}

const ecoTips: Record<string, EcoTip[]> = {
  transport: [
    { category: 'transport', tip: 'Bike to work instead of driving - saves 0.19kg per km' },
    { category: 'transport', tip: 'Use public transportation - 60% less emissions than driving alone' },
    { category: 'transport', tip: 'Combine errands into one trip to reduce total distance' },
  ],
  food: [
    { category: 'food', tip: 'Go meatless one day per week - saves 3.5kg CO₂' },
    { category: 'food', tip: 'Buy local produce - reduces food transport emissions by 90%' },
    { category: 'food', tip: 'Plan meals to reduce food waste' },
  ],
  energy: [
    { category: 'energy', tip: 'Switch to LED bulbs - use 75% less energy' },
    { category: 'energy', tip: 'Unplug devices when not in use - saves 10% on energy bills' },
    { category: 'energy', tip: 'Lower thermostat by 2°C - saves 10% on heating' },
  ],
  shopping: [
    { category: 'shopping', tip: 'Buy secondhand clothing - saves 14.5kg per item' },
    { category: 'shopping', tip: 'Choose minimal packaging products' },
    { category: 'shopping', tip: 'Borrow or rent items instead of buying' },
  ],
  waste: [
    { category: 'waste', tip: 'Compost food scraps - prevents methane emissions' },
    { category: 'waste', tip: 'Recycle paper and plastics properly' },
    { category: 'waste', tip: 'Buy products with less packaging' },
  ],
  water: [
    { category: 'water', tip: 'Take shorter showers - saves 0.09kg per minute' },
    { category: 'water', tip: 'Fix leaky faucets - saves 11,000 liters per year' },
    { category: 'water', tip: 'Use a reusable water bottle - saves 156 plastic bottles yearly' },
  ],
};

export const ActivityTracker = React.memo(function ActivityTracker({ onNavigate }: ActivityTrackerProps) {
  const carbon = useCarbon();
  const [selectedCategory, setSelectedCategory] = useState<CarbonCategory>('transport');
  const [activityType, setActivityType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = Object.entries(categoryConfig) as [CarbonCategory, typeof categoryConfig.transport][];
  const activityTypes = useMemo(() => {
    const categoryData = EMISSION_FACTORS[selectedCategory];
    if (!categoryData) return [];
    return Object.entries(categoryData) as [string, { factor: number; unit: string; name: string }][];
  }, [selectedCategory]);

  const selectedActivity = useMemo(() => {
    return activityTypes.find(([type]) => type === activityType);
  }, [activityTypes, activityType]);

  const unit = selectedActivity?.[1].unit || 'unit';
  const factor = selectedActivity?.[1].factor || 0;

  const estimatedCarbon = useMemo(() => {
    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0 || !selectedActivity) return null;
    return factor * qty;
  }, [quantity, factor, selectedActivity]);

  const handleCategoryChange = useCallback((cat: CarbonCategory) => {
    setSelectedCategory(cat);
    setActivityType('');
    setQuantity('');
  }, []);

  const handleActivityChange = useCallback((type: string) => {
    setActivityType(type);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityType || !quantity) return;

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) return;

    setIsSubmitting(true);
    try {
      const result = await carbon.addActivity(selectedCategory, activityType, qty, notes || undefined);
      if (result.success) {
        setShowSuccess(true);
        setActivityType('');
        setQuantity('');
        setNotes('');
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [activityType, quantity, selectedCategory, notes, carbon]);

  const handleDelete = useCallback(async (id: string) => {
    if (window.confirm('Delete this activity?')) {
      await carbon.deleteActivity(id);
    }
  }, [carbon]);

  const tips = ecoTips[selectedCategory] || [];

  if (carbon.loading && carbon.activities.length === 0) {
    return <TrackerSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-gray-900">Track Activity</h1>
          <p className="text-gray-500 mt-1">Log your daily activities to measure your carbon footprint</p>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3" role="radiogroup" aria-label="Activity categories">
          {categories.map(([key, config]) => {
            const Icon = config.icon;
            const isSelected = selectedCategory === key;
            const catData = carbon.categoryBreakdown[key];
            const showValue = catData && catData.value > 0;

            return (
              <button
                key={key}
                onClick={() => handleCategoryChange(key)}
                className={`flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
                role="radio"
                aria-checked={isSelected}
                aria-label={`${config.label}${showValue ? `, current: ${carbon.formatValue(catData.value)}` : ''}`}
              >
                <div className={`p-2 ${config.color} rounded-lg`} role="presentation">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" aria-hidden="true" />
                </div>
                <span className={`text-xs sm:text-sm font-medium ${isSelected ? 'text-primary-700' : 'text-gray-600'}`}>
                  {config.label}
                </span>
                {showValue && !isSelected && (
                  <span className="text-xs text-gray-400">{carbon.formatValue(catData.value)}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="activity-type" className="block text-sm font-medium text-gray-700 mb-2">
                    Activity Type
                  </label>
                  <div className="relative">
                    <select
                      id="activity-type"
                      value={activityType}
                      onChange={(e) => handleActivityChange(e.target.value)}
                      className="input appearance-none pr-10"
                      required
                      aria-describedby={selectedActivity ? "activity-impact" : undefined}
                    >
                      <option value="">Select an activity...</option>
                      {activityTypes.map(([type, data]) => (
                        <option key={type} value={type}>
                          {data.name} ({formatCarbonValueSmart(data.factor * 10)}/10{data.unit})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" aria-hidden="true" />
                  </div>
                  {selectedActivity && (
                    <p id="activity-impact" className="mt-2 text-sm text-gray-500 flex items-center gap-2">
                      <Info className="w-4 h-4" aria-hidden="true" />
                      {formatCarbonValueSmart(factor)} per {unit} - {selectedActivity[1].name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity ({unit})
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder={`Enter amount in ${unit}`}
                    className="input"
                    required
                    aria-describedby="quantity-preview"
                  />
                  <p id="quantity-preview" className="mt-2 text-sm text-gray-500">
                    {quantity && `You're about to log ${quantity} ${unit}`}
                  </p>
                </div>

                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Notes <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any notes..."
                    className="input"
                    maxLength={200}
                  />
                </div>

                {estimatedCarbon !== null && estimatedCarbon > 0 && (
                  <div className="p-4 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl border border-primary-100" role="status" aria-live="polite">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Leaf className="w-5 h-5 text-primary-600" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Estimated Impact</p>
                        <p className="text-xl font-bold text-gray-900">{formatCarbonValueSmart(estimatedCarbon)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-xl border border-green-200" role="status" aria-live="polite">
                    <Check className="w-5 h-5" aria-hidden="true" />
                    <span className="font-medium">Activity logged successfully!</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!activityType || !quantity || isSubmitting}
                  className="w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  )}
                  {isSubmitting ? 'Logging...' : 'Log Activity'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" aria-hidden="true" />
                Eco Tips
              </h3>
              <div className="space-y-3">
                {tips.map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="p-1 bg-green-100 rounded mt-0.5">
                      <Leaf className="w-3 h-3 text-green-600" aria-hidden="true" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-700">{tip.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-6 text-white">
              <h3 className="font-semibold mb-2">Today's Summary</h3>
              <p className="text-3xl font-bold">{carbon.formatValue(carbon.todayCarbon)}</p>
              <p className="text-primary-100 text-sm mt-1">{carbon.activities.length} activities logged today</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recent Activities</h3>
            {carbon.activities.length > 10 && (
              <button
                onClick={() => onNavigate('insights')}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View All
              </button>
            )}
          </div>
          {carbon.activities.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" aria-hidden="true" />
              <p className="font-medium">No activities logged yet</p>
              <p className="text-sm mt-1">Start tracking your carbon footprint above!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {carbon.activities.slice(0, 10).map((activity) => {
                const config = categoryConfig[activity.category];
                const Icon = config.icon;
                return (
                  <article
                    key={activity.id}
                    className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl group hover:bg-gray-100 transition-colors"
                  >
                    <div className={`p-2 ${config.color} rounded-lg`} role="presentation">
                      <Icon className="w-4 h-4 text-white" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate capitalize">
                        {activity.activity_type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-sm text-gray-500">
                        {activity.quantity} {activity.unit}
                        {activity.notes && <span className="ml-2 text-gray-400">• {activity.notes}</span>}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{carbon.formatValue(activity.carbon_value)}</p>
                      <p className="text-xs text-gray-500">{activity.activity_date}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(activity.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-100 rounded-lg transition-all focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-500"
                      aria-label={`Delete ${activity.activity_type.replace(/_/g, ' ')} activity`}
                    >
                      <Trash className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

const TrackerSkeleton = React.memo(function TrackerSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 p-6 lg:p-8 animate-pulse">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48" />
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 h-96 bg-gray-200 rounded-2xl" />
          <div className="lg:col-span-2 h-64 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    </div>
  );
});

export default ActivityTracker;
