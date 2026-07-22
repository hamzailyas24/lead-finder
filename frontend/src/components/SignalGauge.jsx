const TIER_COLOR = {
  'Excellent Lead': '#14B8A6', // teal
  'High Priority': '#F5A623', // signal amber
  Medium: '#F5A623',
  Low: '#EF6461', // coral
};

export default function SignalGauge({ score, tier, size = 56 }) {
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const color = TIER_COLOR[tier] || '#B7BEC9';

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} title={`${tier} — ${score}/100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth="4" fill="none" className="text-ink-100 dark:text-ink-800" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="4"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-semibold" style={{ color }}>
        {score}
      </div>
    </div>
  );
}
