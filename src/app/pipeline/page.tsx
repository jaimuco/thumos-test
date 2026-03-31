'use client';

import { useState, useEffect } from 'react';
import StageBadge from '@/components/stage-badge';

interface PipelineRow {
  'Gym/Facility Name': string;
  'Facility Type': string;
  'Neighborhood/Area': string;
  'Contact Name': string;
  'Assigned To': string;
  'Pipeline Stage': string;
  [key: string]: string | number;
}

const stages = [
  'Prospect',
  'Outreach',
  'Sampling',
  'Negotiation',
  'Onboarded',
  'Active Partner',
];

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<(PipelineRow & { _index: number })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draggedItem, setDraggedItem] = useState<{
    item: PipelineRow & { _index: number };
    fromStage: string;
  } | null>(null);

  useEffect(() => {
    fetchPipeline();
  }, []);

  const fetchPipeline = async () => {
    try {
      const response = await fetch('/api/sheets');
      const data = await response.json();
      const pipelineWithIndex = data.pipeline.map((row: PipelineRow, idx: number) => ({
        ...row,
        _index: idx,
      }));
      setPipeline(pipelineWithIndex);
    } catch (error) {
      console.error('Failed to fetch pipeline:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getItemsForStage = (stage: string) => {
    return pipeline.filter((item) => item['Pipeline Stage'] === stage);
  };

  const handleDragStart = (item: PipelineRow & { _index: number }, stage: string) => {
    setDraggedItem({ item, fromStage: stage });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (targetStage: string) => {
    if (!draggedItem) return;

    const { item, fromStage } = draggedItem;

    if (fromStage === targetStage) {
      setDraggedItem(null);
      return;
    }

    // Update local state
    const updatedPipeline = pipeline.map((row) =>
      row._index === item._index
        ? { ...row, 'Pipeline Stage': targetStage }
        : row
    );
    setPipeline(updatedPipeline);

    // Update backend
    try {
      const rowValues = [
        item['Gym/Facility Name'],
        item['Facility Type'],
        item['Neighborhood/Area'],
        item['Contact Name'],
        item['Contact Role'],
        item['Phone'],
        item['Email'],
        item['Instagram Handle'],
        item['Source'],
        targetStage,
        item['Assigned To'],
        item['First Contact Date'],
        item['Last Contact Date'],
        item['Next Follow-Up Date'],
        item['Samples Delivered?'],
        item['Sample Drop Date'],
        item['Deal Type'],
        item['Monthly Revenue ($)'],
        item['Notes'],
      ];

      const response = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'updatePipeline',
          rowIndex: item._index,
          values: rowValues,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update stage');
      }
    } catch (error) {
      console.error('Failed to update pipeline:', error);
      // Revert on error
      fetchPipeline();
    }

    setDraggedItem(null);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-4xl font-bold text-[#F5F0E8] mb-8">Pipeline</h1>
        <div className="animate-pulse text-[#888888]">Loading pipeline...</div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-4xl font-bold text-[#F5F0E8] mb-2">Pipeline</h1>
      <p className="text-[#888888] mb-8">Drag cards between columns to update stage</p>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const items = getItemsForStage(stage);
          return (
            <div
              key={stage}
              className="flex-shrink-0 w-full lg:w-80"
            >
              {/* Column Header */}
              <div className="dark-card p-4 border-b-2 border-[#C41E1E] mb-4">
                <h2 className="font-semibold text-[#F5F0E8] flex items-center justify-between">
                  {stage}
                  <span className="bg-[#222222] px-2 py-1 rounded text-sm text-[#D4A843]">
                    {items.length}
                  </span>
                </h2>
              </div>

              {/* Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(stage)}
                className="space-y-3 min-h-[400px] bg-[#111111]/50 rounded-lg p-2"
              >
                {items.map((item) => (
                  <div
                    key={item._index}
                    draggable
                    onDragStart={() => handleDragStart(item, stage)}
                    className={`
                      dark-card p-4 cursor-move hover:border-[#C41E1E] transition-all
                      ${draggedItem?.item._index === item._index ? 'opacity-50' : ''}
                    `}
                  >
                    <h3 className="font-semibold text-[#F5F0E8] mb-2 line-clamp-2">
                      {item['Gym/Facility Name']}
                    </h3>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#888888]">{item['Facility Type']}</span>
                      </div>

                      <p className="text-[#888888]">{item['Neighborhood/Area']}</p>

                      <p className="text-[#888888]">
                        <span className="text-[#888888]">Contact:</span>{' '}
                        {item['Contact Name']}
                      </p>

                      <p className="text-[#888888]">
                        <span className="text-[#888888]">Assigned:</span>{' '}
                        {item['Assigned To']}
                      </p>
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="h-20 flex items-center justify-center">
                    <p className="text-[#888888] text-sm text-center">
                      Drop items here
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Other Stages Section */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-[#888888] mb-4">Other Stages</h2>
        <div className="space-y-2">
          {['Lapsed', 'Lost'].map((stage) => {
            const items = getItemsForStage(stage);
            return (
              <div key={stage} className="dark-card p-4">
                <button
                  className="w-full text-left font-semibold text-[#F5F0E8] flex items-center justify-between"
                  onClick={(e) => {
                    const parent = (e.target as HTMLElement).closest('.dark-card');
                    const itemsContainer = parent?.querySelector('[data-stage-content]');
                    if (itemsContainer) {
                      itemsContainer.classList.toggle('hidden');
                    }
                  }}
                >
                  <span>{stage}</span>
                  <span className="text-[#888888]">({items.length})</span>
                </button>
                <div
                  data-stage-content
                  className="hidden mt-4 space-y-2"
                >
                  {items.map((item) => (
                    <div
                      key={item._index}
                      className="border-l-2 border-[#888888] pl-3 py-2"
                    >
                      <p className="font-medium text-[#F5F0E8]">
                        {item['Gym/Facility Name']}
                      </p>
                      <p className="text-xs text-[#888888]">
                        {item['Neighborhood/Area']} • {item['Contact Name']}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
