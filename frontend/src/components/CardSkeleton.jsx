export default function CardSkeleton() {
  return (
    <div className="card p-4 flex flex-col gap-3 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-ink-100 dark:bg-ink-800 rounded w-2/3" />
          <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-1/3" />
        </div>
        <div className="w-14 h-14 rounded-full bg-ink-100 dark:bg-ink-800" />
      </div>
      <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-3/4" />
      <div className="h-3 bg-ink-100 dark:bg-ink-800 rounded w-1/2" />
      <div className="flex gap-2 pt-2 border-t border-ink-100 dark:border-ink-800">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-8 h-8 rounded-lg bg-ink-100 dark:bg-ink-800" />
        ))}
      </div>
    </div>
  );
}
