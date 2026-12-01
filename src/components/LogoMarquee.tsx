import type { Partner } from '../data/partners';
import { useLang } from '../i18n';
import { asset } from '../lib/assets';
import { useReducedMotion } from '../lib/media';
import { Logo } from './Logo';

/** Optical sizing: square emblems need more height than wide wordmarks to look equally big. */
function opticalHeight(rel: string): number {
  const meta = asset(rel);
  const ratio = meta?.width && meta?.height ? meta.width / meta.height : 3;
  return ratio < 1.3 ? 62 : ratio < 2.2 ? 50 : ratio < 3.5 ? 42 : 34;
}

function Row({ items, reverse, duration }: { items: Partner[]; reverse?: boolean; duration: number }) {
  const { l } = useLang();
  const list = (copy: number) => (
    <ul className="flex shrink-0 items-center gap-14 pe-14 md:gap-20 md:pe-20" aria-hidden={copy > 0 || undefined}>
      {items.map((p) => (
        <li key={`${p.id}-${copy}`} className="flex h-20 shrink-0 items-center">
          <Logo src={p.logo} name={l(p.name)} height={opticalHeight(p.logo)} decorative={copy > 0} className="max-w-[190px] opacity-90 transition-opacity hover:opacity-100" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" dir="ltr">
      <div
        className={`flex w-max ${reverse ? 'animate-marquee-rev' : 'animate-marquee'} group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]`}
        style={{ ['--marquee-duration' as string]: `${duration}s` }}
      >
        {list(0)}
        {list(1)}
      </div>
    </div>
  );
}

/** Two infinite rows moving in opposite directions; pauses on hover/focus; static grid for reduced motion. */
export function LogoMarquee({ rowA, rowB }: { rowA: Partner[]; rowB: Partner[] }) {
  const reduced = useReducedMotion();
  const { l } = useLang();
  if (reduced) {
    return (
      <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
        {[...rowA, ...rowB].map((p) => (
          <li key={p.id} className="flex h-16 items-center">
            <Logo src={p.logo} name={l(p.name)} height={opticalHeight(p.logo)} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="space-y-8">
      <Row items={rowA} duration={48} />
      <Row items={rowB} reverse duration={42} />
    </div>
  );
}
