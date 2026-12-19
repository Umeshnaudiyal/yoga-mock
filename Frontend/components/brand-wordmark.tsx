/** Studio brand logo rendering the transparent Vedant Yogkulam emblem and wordmark cleanly on light or dark surfaces. */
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
        src="/images/logo-v2-mark-light.png"
        alt="Vedant Yogkulam"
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
      src={light ? '/images/logo-v2-light.png' : '/images/logo-v2-dark.png'}
      alt="Vedant Yogkulam"
      width={1567}
      height={903}
      decoding="sync"
      className={`${heightClass} w-auto shrink-0 object-contain transition-transform duration-300 [image-rendering:-webkit-optimize-contrast] ${className}`}
    />
  );
}
