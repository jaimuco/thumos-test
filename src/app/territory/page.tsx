import { getSheetData } from '@/lib/sheets';

interface TerritoryRow {
  'Neighborhood/Area': string;
  'Phase': string;
  'Status': string;
  '# Gyms Identified': string;
  '# Contacted': string;
  '# Partners': string;
  'Notes': string;
  'Contact Rate (%)': string;
  'Conversion Rate (%)': string;
}

export default async function TerritoryPage() {
  const territory = (await getSheetData('Territory Map')) as TerritoryRow[];

  // Group by phase
  const phases: Record<string, TerritoryRow[]> = {};
  territory.forEach((row) => {
    const phase = row['Phase'] || 'Unknown';
    if (!phases[phase]) {
      phases[phase] = [];
    }
    phases[phase].push(row);
  });

  const sortedPhases = Object.keys(phases).sort();

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('complete')) return 'bg-[#22B573]';
    if (statusLower.includes('in progress')) return 'bg-[#2D8CFF]';
    if (statusLower.includes('not started')) return 'bg-[#666666]';
    return 'bg-[#888888]';
  };

  const ProgressBar = ({ value }: { value: string }) => {
    const numValue = parseFloat(value) || 0;
    return (
      <div className="w-full bg-[#222222] rounded-full h-2 overflow-hidden">
        <div
          className="bg-[#C41E1E] h-full transition-all"
          style={{ width: `${Math.min(numValue, 100)}%` }}
        />
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-[#F5F0E8] mb-2">Territory Map</h1>
        <p className="text-[#888888]">Neighborhood coverage and progress by phase</p>
      </div>

      {/* Territories by Phase */}
      {sortedPhases.map((phase) => (
        <section key={phase}>
          <h2 className="text-xl font-bold text-[#D4A843] mb-4">{phase}</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#222222]">
                  <th className="text-left p-3 text-[#888888] font-semibold text-sm">
                    Neighborhood
                  </th>
                  <th className="text-left p-3 text-[#888888] font-semibold text-sm">
                    Status
                  </th>
                  <th className="text-right p-3 text-[#888888] font-semibold text-sm">
                    Gyms ID
                  </th>
                  <th className="text-right p-3 text-[#888888] font-semibold text-sm">
                    Contacted
                  </th>
                  <th className="text-right p-3 text-[#888888] font-semibold text-sm">
                    Partners
                  </th>
                  <th className="text-center p-3 text-[#888888] font-semibold text-sm">
                    Contact Rate
                  </th>
                  <th className="text-center p-3 text-[#888888] font-semibold text-sm">
                    Conversion Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {phases[phase].map((row, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-[#222222] hover:bg-[#1A1A1A] transition-colors"
                  >
                    <td className="p-3 text-[#F5F0E8] font-medium">
                      {row['Neighborhood/Area']}
                    </td>
                    <td className="p-3">
                      <span
                        className={`
                          inline-block px-3 py-1 rounded-full text-xs font-semibold text-white
                          ${getStatusColor(row['Status'])}
                        `}
                      >
                        {row['Status']}
                      </span>
                    </td>
                    <td className="p-3 text-right text-[#F5F0E8]">
                      {row['# Gyms Identified']}
                    </td>
                    <td className="p-3 text-right text-[#F5F0E8]">
                      {row['# Contacted']}
                    </td>
                    <td className="p-3 text-right text-[#F5F0E8]">
                      {row['# Partners']}
                    </td>
                    <td className="p-3">
                      <div className="space-y-1">
                        <ProgressBar value={row['Contact Rate (%)']} />
                        <p className="text-xs text-[#888888] text-center">
                          {row['Contact Rate (%)']}%
                        </p>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="space-y-1">
                        <ProgressBar value={row['Conversion Rate (%)']} />
                        <p className="text-xs text-[#888888] text-center">
                          {row['Conversion Rate (%)']}%
                        </p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Notes for this phase */}
          {phases[phase].some((row) => row['Notes']) && (
            <div className="mt-4 space-y-2">
              {phases[phase]
                .filter((row) => row['Notes'])
                .map((row, idx) => (
                  <div key={idx} className="dark-card p-3">
                    <p className="text-sm font-medium text-[#D4A843]">
                      {row['Neighborhood/Area']}
                    </p>
                    <p className="text-sm text-[#888888] mt-1">{row['Notes']}</p>
                  </div>
                ))}
            </div>
          )}
        </section>
      ))}

      {/* Summary Stats */}
      <section className="dark-card p-6 border-t border-[#222222]">
        <h2 className="text-lg font-bold text-[#F5F0E8] mb-4">Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <p className="text-[#888888] text-sm mb-1">Total Neighborhoods</p>
            <p className="text-2xl font-bold text-[#D4A843]">{territory.length}</p>
          </div>
          <div>
            <p className="text-[#888888] text-sm mb-1">Total Gyms Identified</p>
            <p className="text-2xl font-bold text-[#D4A843]">
              {territory.reduce((sum, row) => sum + (parseInt(row['# Gyms Identified']) || 0), 0)}
            </p>
          </div>
          <div>
            <p className="text-[#888888] text-sm mb-1">Total Contacted</p>
            <p className="text-2xl font-bold text-[#1ABC9C]">
              {territory.reduce((sum, row) => sum + (parseInt(row['# Contacted']) || 0), 0)}
            </p>
          </div>
          <div>
            <p className="text-[#888888] text-sm mb-1">Total Partners</p>
            <p className="text-2xl font-bold text-[#22B573]">
              {territory.reduce((sum, row) => sum + (parseInt(row['# Partners']) || 0), 0)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
