import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { formatCarbonValue, getDailyAverageEmissions } from '../lib/carbonCalculations';
import { User, Target, Leaf, Check, AlertCircle } from 'lucide-react';

export function Settings() {
  const { profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [carbonGoal, setCarbonGoal] = useState(profile?.carbon_goal || 5000);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dailyAvg = getDailyAverageEmissions();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const { error } = await updateProfile({
      full_name: fullName,
      carbon_goal: carbonGoal,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50/30 p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1">Manage your profile and preferences</p>
        </div>

        <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div className="p-2 bg-primary-100 rounded-xl">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
          </div>

          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div className="p-2 bg-accent-100 rounded-xl">
              <Target className="w-5 h-5 text-accent-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Carbon Goals</h2>
          </div>

          <div>
            <label htmlFor="carbonGoal" className="block text-sm font-medium text-gray-700 mb-2">
              Monthly Carbon Goal (kg)
            </label>
            <input
              id="carbonGoal"
              type="number"
              min="100"
              max="20000"
              value={carbonGoal}
              onChange={(e) => setCarbonGoal(parseInt(e.target.value) || 5000)}
              className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500 mt-2">
              Average daily: {formatCarbonValue(dailyAvg)} ({formatCarbonValue(dailyAvg * 30)}/month)
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-gray-900">Goal Breakdown</p>
              <p className="text-sm text-gray-500">Daily target based on your monthly goal</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-primary-600">{formatCarbonValue(carbonGoal / 30)}</p>
              <p className="text-xs text-gray-500">per day</p>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl border border-red-200">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-xl border border-green-200">
              <Check className="w-5 h-5" />
              <span>Settings saved successfully!</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Check className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        </form>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div className="p-2 bg-green-100 rounded-xl">
              <Leaf className="w-5 h-5 text-green-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">About Carbon Footprint</h2>
          </div>

          <div className="space-y-4 pt-4">
            <div>
              <h3 className="font-medium text-gray-900">What is a carbon footprint?</h3>
              <p className="text-sm text-gray-600 mt-1">
                A carbon footprint is the total amount of greenhouse gases (including carbon dioxide and methane) that are generated by our actions.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900">Global average</h3>
              <p className="text-sm text-gray-600 mt-1">
                The average carbon footprint for a person worldwide is about 4 tons per year. However, in developed countries, this can be much higher - up to 15-20 tons per year.
              </p>
            </div>

            <div>
              <h3 className="font-medium text-gray-900">What can you do?</h3>
              <p className="text-sm text-gray-600 mt-1">
                Simple actions like using public transport, reducing meat consumption, and conserving energy can significantly reduce your carbon footprint.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
