'use client';

import { useBookingModal } from './booking-modal';

export function OpenBookingButton({
  program,
  className = '',
  children,
}: {
  program?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { openBooking } = useBookingModal();

  return (
    <button type="button" onClick={() => openBooking(program)} className={className}>
      {children}
    </button>
  );
}

