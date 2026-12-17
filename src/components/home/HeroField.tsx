/**
 * The hero background: a quiet dot grid that fades out at its edges.
 * Deliberately still, so the rotation dial is the one moving signature.
 */
export function HeroField() {
  return (
    <div aria-hidden className="hero-field pointer-events-none absolute inset-x-0 top-0 h-[46rem] overflow-hidden">
      <div className="hero-field__dots" />
    </div>
  );
}
