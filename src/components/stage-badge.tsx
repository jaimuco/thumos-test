interface StageBadgeProps {
  stage: string;
  size?: 'sm' | 'md';
}

const stageColors: Record<string, { bg: string; text: string }> = {
  Prospect: { bg: 'bg-[#6B7280]', text: 'text-[#F5F0E8]' },
  Outreach: { bg: 'bg-[#E8652B]', text: 'text-white' },
  Sampling: { bg: 'bg-[#D4A843]', text: 'text-[#111111]' },
  Negotiation: { bg: 'bg-[#2D8CFF]', text: 'text-white' },
  Onboarded: { bg: 'bg-[#22B573]', text: 'text-white' },
  'Active Partner': { bg: 'bg-[#1ABC9C]', text: 'text-[#111111]' },
  Lapsed: { bg: 'bg-[#E67E22]', text: 'text-white' },
  Lost: { bg: 'bg-[#9B59B6]', text: 'text-white' },
};

export default function StageBadge({ stage, size = 'md' }: StageBadgeProps) {
  const colors = stageColors[stage] || stageColors.Prospect;
  const sizeClasses = size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm';

  return (
    <span className={`inline-block rounded-full font-semibold ${colors.bg} ${colors.text} ${sizeClasses}`}>
      {stage}
    </span>
  );
}
