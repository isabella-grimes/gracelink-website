import { isPlaceholder } from '../data/site';

/**
 * Renders a content value. Unfilled {{PLACEHOLDERS}} get a subtle dashed
 * outline so they are easy to spot before launch (edit them in src/data/).
 */
export function Ph({ value, className = '' }: { value: string; className?: string }) {
  if (!isPlaceholder(value)) return <span className={className}>{value}</span>;
  return (
    <span
      dir="ltr"
      title="Placeholder — edit in src/data/"
      className={`inline-block rounded-md border border-dashed border-current/40 px-1.5 font-mono text-[0.85em] opacity-80 ${className}`}
      style={{ borderColor: 'currentColor' }}
    >
      {value}
    </span>
  );
}
