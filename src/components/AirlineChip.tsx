import { airlineLogoUrl, airlineSize, type Airline } from '../data/airlines';

/**
 * A boarding-pass stub: the airline logo, a perforated tear line with notches,
 * and the IATA code. `notch` is the colour of the surface behind the chip.
 */
export function AirlineChip({ a, decorative = false, notch = '#0b1438', size, eager = false }: { a: Airline; decorative?: boolean; notch?: string; size?: { width: number; height: number }; eager?: boolean }) {
  const { width, height } = size ?? airlineSize(a);
  const dark = a.d === 1;
  return (
    <div
      className={`group/chip relative flex h-[68px] shrink-0 items-stretch rounded-2xl shadow-[0_12px_30px_-18px_rgba(0,0,0,.7)] ring-1 transition-transform duration-300 hover:-translate-y-1 ${
        dark ? 'bg-[#1B2A6B] ring-white/10' : 'bg-white ring-black/5'
      }`}
    >
      <span className="flex items-center px-5">
        <img
          src={airlineLogoUrl(a)}
          width={width}
          height={height}
          alt={decorative ? '' : a.n}
          title={decorative ? undefined : a.n}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="select-none object-contain"
          style={{ width, height }}
        />
      </span>
      <span
        aria-hidden="true"
        className={`relative flex w-11 items-center justify-center border-s-2 border-dashed font-mono text-[11px] font-bold tracking-wider ${
          dark ? 'border-white/20 text-white/80' : 'border-slate-200 text-[#1B2A6B]/70'
        }`}
      >
        <span className="absolute -start-[7px] -top-[6px] h-3 w-3 rounded-full" style={{ background: notch }} />
        <span className="absolute -bottom-[6px] -start-[7px] h-3 w-3 rounded-full" style={{ background: notch }} />
        {a.c}
      </span>
    </div>
  );
}
