import { getSheetData } from '@/lib/sheets';
import ActionCard from '@/components/action-card';
import { Suspense } from 'react';

async function getTodaysActions() {
  const pipeline = await getSheetData('Pipeline');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const threeJaysFromNow = new Date(today);
  threeJaysFromNow.setDate(threeJaysFromNow.getDate() + 3);

  const overdue: any[] = [];
  const dueToday: any[] = [];
  const comingUp: any[] = [];

  pipeline.forEach((row, index) => {
    const followUpDate = new Date(row['Next Follow-Up Date']);
    followUpDate.setHours(0, 0, 0, 0);

    if (followUpDate < today) {
      overdue.push({ ...row, _index: index });
    } else if (followUpDate.getTime() === today.getTime()) {
      dueToday.push({ ...row, _index: index });
    } else if (followUpDate <= threeJaysFromNow) {
      comingUp.push({ ...row, _index: index });
    }
  });

  // Sort by date
  const sortByDate = (a: any, b: any) => {
    return (
      new Date(a['Next Follow-Up Date']).getTime() -
      new Date(b['Next Follow-Up Date']).getTime()
    );
  };

  return {
    overdue: overdue.sort(sortByDate),
    dueToday: dueToday.sort(sortByDate),
    comingUp: comingUp.sort(sortByDate),
    pipeline,
  };
}

async function getStats(pipeline: any[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalPipeline = pipeline.length;
  const overduCount = pipeline.filter((row) => {
    const followUpDate = new Date(row['Next Follow-Up Date']);
    followUpDate.setHours(0, 0, 0, 0);
    return followUpDate < today;
  }).length;

  const activePartners = pipeline.filter(
    (row) => row['Pipeline Stage'] === 'Active Partner'
  ).length;

  const totalFollowUps = pipeline.filter((row) => {
    const followUpDate = new Date(row['Next Follow-Up Date']);
    followUpDate.setHours(0, 0, 0, 0);
    return followUpDate <= new Date();
  }).length;

  return {
    totalFollowUps,
    overduCount,
    activePartners,
    totalPipeline,
  };
}

function TodaysActionsSkeleton() {
  return (
    <div className="p-6 space-y-8">
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="dark-card p-4 h-24 animate-pulse" />
        ))}
      </div>
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="dark-card h-48 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default async function Home() {
  const { overdue, dueToday, comingUp, pipeline } = await getTodaysActions();
  const stats = await getStats(pipeline);

  return (
    <div className="p-4 md:p-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-[#F5F0E8] mb-2">
          Today's Actions
        </h1>
        <p className="text-[#888888]">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="dark-card p-4">
          <div className="text-sm text-[#888888] mb-1">Follow-ups Due</div>
          <div className="text-3xl font-bold text-[#F5F0E8]">
            {stats.totalFollowUps}
          </div>
        </div>
        <div className="dark-card p-4">
          <div className="text-sm text-[#888888] mb-1">Overdue</div>
          <div className="text-3xl font-bold text-[#C41E1E]">
            {stats.overduCount}
          </div>
        </div>
        <div className="dark-card p-4">
          <div className="text-sm text-[#888888] mb-1">Active Partners</div>
          <div className="text-3xl font-bold text-[#1ABC9C]">
            {stats.activePartners}
          </div>
        </div>
        <div className="dark-card p-4">
          <div className="text-sm text-[#888888] mb-1">Total Pipeline</div>
          <div className="text-3xl font-bold text-[#D4A843]">
            {stats.totalPipeline}
          </div>
        </div>
      </div>

      {/* Overdue Section */}
      {overdue.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-[#C41E1E] mb-4 flex items-center gap-2">
            <span>🔴</span> Overdue ({overdue.length})
          </h2>
          <div className="space-y-3">
            {overdue.map((row, idx) => (
              <Suspense key={idx} fallback={<div className="dark-card h-32 animate-pulse" />}>
                <ActionCard
                  gymName={row['Gym/Facility Name']}
                  facilityType={row['Facility Type']}
                  neighborhood={row['Neighborhood/Area']}
                  contactName={row['Contact Name']}
                  assignedTo={row['Assigned To']}
                  lastContactDate={row['Last Contact Date']}
                  stage={row['Pipeline Stage']}
                  notes={row['Notes']}
                  nextFollowUpDate={row['Next Follow-Up Date']}
                  rowIndex={row._index}

                />
              </Suspense>
            ))}
          </div>
        </section>
      )}

      {/* Due Today Section */}
      {dueToday.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-[#E8652B] mb-4 flex items-center gap-2">
            <span>🟠</span> Due Today ({dueToday.length})
          </h2>
          <div className="space-y-3">
            {dueToday.map((row, idx) => (
              <Suspense key={idx} fallback={<div className="dark-card h-32 animate-pulse" />}>
                <ActionCard
                  gymName={row['Gym/Facility Name']}
                  facilityType={row['Facility Type']}
                  neighborhood={row['Neighborhood/Area']}
                  contactName={row['Contact Name']}
                  assignedTo={row['Assigned To']}
                  lastContactDate={row['Last Contact Date']}
                  stage={row['Pipeline Stage']}
                  notes={row['Notes']}
                  nextFollowUpDate={row['Next Follow-Up Date']}
                  rowIndex={row._index}

                />
              </Suspense>
            ))}
          </div>
        </section>
      )}

      {/* Coming Up Section */}
      {comingUp.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-[#D4A843] mb-4 flex items-center gap-2">
            <span>🟡</span> Coming Up ({comingUp.length})
          </h2>
          <div className="space-y-3">
            {comingUp.map((row, idx) => (
              <Suspense key={idx} fallback={<div className="dark-card h-32 animate-pulse" />}>
                <ActionCard
                  gymName={row['Gym/Facility Name']}
                  facilityType={row['Facility Type']}
                  neighborhood={row['Neighborhood/Area']}
                  contactName={row['Contact Name']}
                  assignedTo={row['Assigned To']}
                  lastContactDate={row['Last Contact Date']}
                  stage={row['Pipeline Stage']}
                  notes={row['Notes']}
                  nextFollowUpDate={row['Next Follow-Up Date']}
                  rowIndex={row._index}

                />
              </Suspense>
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {overdue.length === 0 && dueToday.length === 0 && comingUp.length === 0 && (
        <div className="dark-card p-12 text-center">
          <p className="text-[#888888] text-lg">
            ✨ No actions needed right now. Great work!
          </p>
        </div>
      )}
    </div>
  );
}
