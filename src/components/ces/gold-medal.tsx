import water from '@/assets/medals/medal-water.webp';
import fruit from '@/assets/medals/medal-fruit.webp';
import steps from '@/assets/medals/medal-steps.webp';
import strength from '@/assets/medals/medal-strength.webp';
import sun from '@/assets/medals/medal-sun.webp';
import sleep from '@/assets/medals/medal-sleep.webp';
import reading from '@/assets/medals/medal-reading.webp';
import food from '@/assets/medals/medal-food.webp';
import lightning from '@/assets/medals/medal-lightning.webp';
import crown from '@/assets/medals/medal-crown.webp';
import trophy from '@/assets/medals/medal-trophy.webp';
import check from '@/assets/medals/medal-check.webp';

export const goldMedals = { water, fruit, steps, strength, workout: strength, sun, sleep, reading, food, lightning, crown, trophy, check } as const;
export type GoldMedalKind = keyof typeof goldMedals;

/** Single luxury 3D gold coin used for every completed habit/day medal. */
export function GoldMedal({ kind, className = '' }: { kind: GoldMedalKind; className?: string }) {
  return <img className={`gold-medal ${className}`} src={goldMedals[kind]} alt="" aria-hidden="true" width={240} height={240} loading="lazy" decoding="async" draggable={false} />;
}
