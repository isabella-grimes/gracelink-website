import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { HTMLAttributes, PointerEvent, ReactNode } from 'react';
import { useFinePointer, useReducedMotion } from '../lib/media';

interface TiltCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'> {
  children: ReactNode;
  max?: number;
  glare?: boolean;
}

/** Card that tilts toward the cursor with a soft glare highlight. */
export function TiltCard({ children, max = 8, glare = true, className = '', ...rest }: TiltCardProps) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 200, damping: 20 });
  const glareBg = useTransform([px, py], ([x, y]: number[]) => `radial-gradient(420px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.22), transparent 45%)`);
  const active = fine && !reduced;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!active) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className="h-full [perspective:1000px]">
      <motion.div
        {...rest}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={active ? { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' } : undefined}
        className={`relative ${className}`}
      >
        {children}
        {glare && active && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glareBg }} />}
      </motion.div>
    </div>
  );
}
