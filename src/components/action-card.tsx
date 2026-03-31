'use client';

import { useState } from 'react';
import StageBadge from './stage-badge';
import LogActivityModal, { ActivityData } from './log-activity-modal';

interface ActionCardProps {
  gymName: string;
  facilityType: string;
  neighborhood: string;
  contactName: string;
  assignedTo: string;
  lastContactDate: string;
  stage: string;
  notes: string;
  nextFollowUpDate: string;
  rowIndex: number;
}

export default function ActionCard({
  gymName,
  facilityType,
  neighborhood,
  contactName,
  assignedTo,
  lastContactDate,
  stage,
  notes,
  nextFollowUpDate,
  rowIndex,
}: ActionCardProps) {
  const [isLogActivityOpen, setIsLogActivityOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogActivity = async (activityData: ActivityData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'appendActivity',
          ...activityData,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to log activity');
      }

      window.location.reload();
    } finally {
      setIsLoading(false);
    }
  };

  const handleReschedule = async () => {
    const newDate = prompt('Enter new follow-up date (YYYY-MM-DD):', nextFollowUpDate);
    if (!newDate) return;

    setIsLoading(true);
    try {
      // Fetch current row data to update
      const sheetsResponse = await fetch('/api/sheets');
      const { pipeline } = await sheetsResponse.json();

      if (rowIndex < pipeline.length) {
        const row = pipeline[rowIndex];
        const rowValues = [
          row['Gym/Facility Name'],
          row['Facility Type'],
          row['Neighborhood/Area'],
          row['Contact Name'],
          row['Contact Role'],
          row['Phone'],
          row['Email'],
          row['Instagram Handle'],
          row['Source'],
          row['Pipeline Stage'],
          row['Assigned To'],
          row['First Contact Date'],
          row['Last Contact Date'],
          newDate,
          row['Samples Delivered?'],
          row['Sample Drop Date'],
          row['Deal Type'],
          row['Monthly Revenue ($)'],
          row['Notes'],
        ];

        const response = await fetch('/api/sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'updatePipeline',
            rowIndex,
            values: rowValues,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to reschedule');
        }

        window.location.reload();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkDone = async () => {
    const currentDate = new Date(nextFollowUpDate);
    const newDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    const formattedDate = newDate.toISOString().split('T')[0];

    setIsLoading(true);
    try {
      const sheetsResponse = await fetch('/api/sheets');
      const { pipeline } = await sheetsResponse.json();

      if (rowIndex < pipeline.length) {
        const row = pipeline[rowIndex];
        const rowValues = [
          row['Gym/Facility Name'],
          row['Facility Type'],
          row['Neighborhood/Area'],
          row['Contact Name'],
          row['Contact Role'],
          row['Phone'],
          row['Email'],
          row['Instagram Handle'],
          row['Source'],
          row['Pipeline Stage'],
          row['Assigned To'],
          row['First Contact Date'],
          row['Last Contact Date'],
          formattedDate,
          row['Samples Delivered?'],
          row['Sample Drop Date'],
          row['Deal Type'],
          row['Monthly Revenue ($)'],
          row['Notes'],
        ];

        const response = await fetch('/api/sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'updatePipeline',
            rowIndex,
            values: rowValues,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to mark done');
        }

        window.location.reload();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="dark-card p-4 hover:border-[#C41E1E] transition-colors">
        <div className="space-y-3">
          {/* Header: Gym name and stage */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-[#F5F0E8] flex-1">{gymName}</h3>
            <StageBadge stage={stage} size="sm" />
          </div>

          {/* Facility type and neighborhood */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs bg-[#222222] text-[#D4A843] px-2 py-1 rounded">
              {facilityType}
            </span>
            <span className="text-xs text-[#888888]">{neighborhood}</span>
          </div>

          {/* Contact info */}
          <div className="text-sm space-y-1">
            <p className="text-[#F5F0E8]">
              <span className="text-[#888888]">Contact:</span> {contactName}
            </p>
            <p className="text-[#888888]">
              <span className="text-[#888888]">Assigned:</span> {assignedTo}
            </p>
            {lastContactDate && (
              <p className="text-[#888888] text-xs">
                Last contact: {lastContactDate}
              </p>
            )}
          </div>

          {/* Notes */}
          {notes && (
            <p className="text-xs text-[#888888] line-clamp-2">{notes}</p>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => setIsLogActivityOpen(true)}
              disabled={isLoading}
              className="flex-1 text-xs btn-secondary disabled:opacity-50"
            >
              Log Activity
            </button>
            <button
              onClick={handleReschedule}
              disabled={isLoading}
              className="flex-1 text-xs btn-secondary disabled:opacity-50"
            >
              Reschedule
            </button>
            <button
              onClick={handleMarkDone}
              disabled={isLoading}
              className="flex-1 text-xs btn-primary disabled:opacity-50"
            >
              Mark Done
            </button>
          </div>
        </div>
      </div>

      <LogActivityModal
        isOpen={isLogActivityOpen}
        gymName={gymName}
        contactPerson={contactName}
        onClose={() => setIsLogActivityOpen(false)}
        onSubmit={handleLogActivity}
      />
    </>
  );
}
