/** Studio brand logo rendering the extracted transparent Tejendra Yoga emblem and wordmark cleanly on light or dark surfaces. */
export function BrandWordmark({
  light = false,
  size = 'md',
  markOnly = false,
  className = '',
}: {
  light?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  markOnly?: boolean;
  className?: string;
}) {
  if (markOnly) {
    return (
      <img
        src="/images/logo-mark-light.png"
        alt="TejYog — Tejendra Yoga"
        className={`h-9 w-9 shrink-0 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.28)] ${className}`}
      />
    );
  }

  const heightClass =
    size === 'xs'
      ? 'h-9 sm:h-10'
      : size === 'sm'
        ? 'h-10 sm:h-11 lg:h-12'
        : size === 'lg'
          ? 'h-20 sm:h-24 lg:h-[96px]'
          : 'h-12 sm:h-14 lg:h-[58px]';

  return (
    <img
      src={light ? '/images/logo-light.png' : '/images/logo-dark.png'}
      alt="TejYog — Tejendra Yoga"
      className={`${heightClass} w-auto shrink-0 object-contain transition-transform duration-300 ${
        light
          ? 'drop-shadow-[0_4px_14px_rgba(6,16,11,0.35)]'
          : 'drop-shadow-[0_2px_6px_rgba(24,43,34,0.08)]'
      } ${className}`}
    />
  );
}
