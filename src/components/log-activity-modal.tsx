'use client';

import { useState } from 'react';

interface LogActivityModalProps {
  isOpen: boolean;
  gymName: string;
  contactPerson: string;
  onClose: () => void;
  onSubmit: (data: ActivityData) => Promise<void>;
}

export interface ActivityData {
  date: string;
  gymName: string;
  activityType: string;
  contactPerson: string;
  outcome: string;
  nextStep: string;
  loggedBy: string;
}

const activityTypes = [
  'Walk-in',
  'Phone Call',
  'Text',
  'Email',
  'DM',
  'Sample Drop',
  'Thumos Day',
  'Restock',
  'Check-in',
  'Other',
];

const outcomes = ['Positive', 'Neutral', 'No Response', 'Negative'];
const assignees = ['Connor', 'Broc'];

export default function LogActivityModal({
  isOpen,
  gymName,
  contactPerson,
  onClose,
  onSubmit,
}: LogActivityModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ActivityData>({
    date: new Date().toISOString().split('T')[0],
    gymName,
    activityType: 'Phone Call',
    contactPerson,
    outcome: 'Positive',
    nextStep: '',
    loggedBy: 'Connor',
  });

  const handleChange = (field: keyof ActivityData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        gymName,
        activityType: 'Phone Call',
        contactPerson,
        outcome: 'Positive',
        nextStep: '',
        loggedBy: 'Connor',
      });
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="dark-card w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[#222222]">
          <h2 className="text-xl font-bold text-[#F5F0E8]">Log Activity</h2>
          <button
            onClick={onClose}
            className="text-[#888888] hover:text-[#F5F0E8] text-xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="dark-input w-full"
              required
            />
          </div>

          {/* Gym Name */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Gym Name
            </label>
            <input
              type="text"
              value={formData.gymName}
              disabled
              className="dark-input w-full opacity-75 cursor-not-allowed"
            />
          </div>

          {/* Activity Type */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Activity Type
            </label>
            <select
              value={formData.activityType}
              onChange={(e) => handleChange('activityType', e.target.value)}
              className="dark-input w-full"
              required
            >
              {activityTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Contact Person */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Contact Person
            </label>
            <input
              type="text"
              value={formData.contactPerson}
              disabled
              className="dark-input w-full opacity-75 cursor-not-allowed"
            />
          </div>

          {/* Outcome */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Outcome
            </label>
            <select
              value={formData.outcome}
              onChange={(e) => handleChange('outcome', e.target.value)}
              className="dark-input w-full"
              required
            >
              {outcomes.map((outcome) => (
                <option key={outcome} value={outcome}>
                  {outcome}
                </option>
              ))}
            </select>
          </div>

          {/* Next Step */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Next Step
            </label>
            <textarea
              value={formData.nextStep}
              onChange={(e) => handleChange('nextStep', e.target.value)}
              className="dark-input w-full resize-none h-20"
              placeholder="What's the next action?"
            />
          </div>

          {/* Logged By */}
          <div>
            <label className="block text-sm font-medium text-[#F5F0E8] mb-2">
              Logged By
            </label>
            <select
              value={formData.loggedBy}
              onChange={(e) => handleChange('loggedBy', e.target.value)}
              className="dark-input w-full"
              required
            >
              {assignees.map((assignee) => (
                <option key={assignee} value={assignee}>
                  {assignee}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-[#222222]">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 btn-secondary disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
