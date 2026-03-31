import { getSheetData } from '@/lib/sheets';
import StageBadge from '@/components/stage-badge';

interface PipelineRow {
  'Gym/Facility Name': string;
  'Assigned To': string;
  'Next Follow-Up Date': string;
  'Pipeline Stage': string;
  'Contact Name': string;
  'Notes': string;
  [key: string]: string;
}

function getWeekDates() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - dayOfWeek + 1);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { start: monday, end: sunday };
}

function getMonthDates() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start, end };
}

function getQuarterDates() {
  const now = new Date();
  const quarter = Math.floor(now.getMonth() / 3);
  const start = new Date(now.getFullYear(), quarter * 3, 1);
  const end = new Date(now.getFullYear(), quarter * 3 + 3, 0);
  return { start, end };
}

function categorizeDeadlines(
  items: PipelineRow[],
  startDate: Date,
  endDate: Date
) {
  const grouped: Record<string, PipelineRow[]> = {
    Connor: [],
    Broc: [],
  };

  items
    .filter((item) => {
      const followUpDate = new Date(item['Next Follow-Up Date']);
      return followUpDate >= startDate && followUpDate <= endDate;
    })
    .forEach((item) => {
      const assignee = item['Assigned To'] || 'Connor';
      if (!grouped[assignee]) {
        grouped[assignee] = [];
      }
      grouped[assignee].push(item);
    });

  // Sort each group by date
  Object.keys(grouped).forEach((assignee) => {
    grouped[assignee].sort((a, b) => {
      return (
        new Date(a['Next Follow-Up Date']).getTime() -
        new Date(b['Next Follow-Up Date']).getTime()
      );
    });
  });

  return grouped;
}

function getDateColor(followUpDate: string) {
  const date = new Date(followUpDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  if (date < today) {
    return 'text-[#C41E1E]'; // Overdue - red
  } else if (date.getTime() === today.getTime()) {
    return 'text-[#E8652B]'; // Due today - orange
  }
  return 'text-[#F5F0E8]'; // Upcoming - cream
}

async function DeadlinesSection({
  title,
  pipeline,
  getDateRange,
}: {
  title: string;
  pipeline: PipelineRow[];
  getDateRange: () => { start: Date; end: Date };
}) {
  const { start, end } = getDateRange();
  const grouped = categorizeDeadlines(pipeline, start, end);
  const totalItems = Object.values(grouped).reduce((sum, items) => sum + items.length, 0);

  if (totalItems === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="text-xl font-bold text-[#F5F0E8] mb-4">{title}</h2>
      <div className="space-y-4">
        {Object.entries(grouped).map(([assignee, items]) => {
          if (items.length === 0) return null;

          return (
            <div key={assignee} className="dark-card p-4">
              <h3 className="font-semibold text-[#D4A843] mb-3">
                {assignee} ({items.length})
              </h3>

              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="border-l-2 border-[#222222] pl-3 py-2 hover:border-[#C41E1E] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[#F5F0E8]">
                          {item['Gym/Facility Name']}
                        </p>
                        <p className="text-sm text-[#888888]">
                          {item['Contact Name']}
                        </p>
                      </div>
                      <StageBadge stage={item['Pipeline Stage']} size="sm" />
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <p className={`text-sm font-medium ${getDateColor(item['Next Follow-Up Date'])}`}>
                        {new Date(item['Next Follow-Up Date']).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            weekday: 'short',
                          }
                        )}
                      </p>
                    </div>

                    {item['Notes'] && (
                      <p className="text-xs text-[#888888] mt-2 line-clamp-2">
                        {item['Notes']}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default async function DeadlinesPage() {
  const pipeline = await getSheetData('Pipeline');

  return (
    <div className="p-4 md:p-6 space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#F5F0E8] mb-2">Deadlines</h1>
        <p className="text-[#888888]">Follow-up dates by period and assignee</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#C41E1E]" />
          <span className="text-[#888888]">Overdue</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#E8652B]" />
          <span className="text-[#888888]">Due Today</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#F5F0E8]" />
          <span className="text-[#888888]">Upcoming</span>
        </div>
      </div>

      {/* This Week */}
      <DeadlinesSection
        title="This Week"
        pipeline={pipeline}
        getDateRange={getWeekDates}
      />

      {/* This Month */}
      <DeadlinesSection
        title="This Month"
        pipeline={pipeline}
        getDateRange={getMonthDates}
      />

      {/* This Quarter */}
      <DeadlinesSection
        title="This Quarter"
        pipeline={pipeline}
        getDateRange={getQuarterDates}
      />

      {/* No deadlines message */}
      <div className="dark-card p-12 text-center">
        <p className="text-[#888888]">
          ✨ All deadlines accounted for!
        </p>
      </div>
    </div>
  );
}
