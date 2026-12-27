import { Bell, MessageCircleQuestion } from 'lucide-react';
import { HDFC_LOGO_SRC, MERCHANT_IDENTITY } from '../../types/shell';

interface AppHeaderProps {
  onHelpClick: () => void;
  onNotificationsClick: () => void;
}

export function AppHeader({ onHelpClick, onNotificationsClick }: AppHeaderProps) {
  return (
    <header
      data-tour-safe-top="true"
      className="sticky top-0 z-30 mx-auto w-full max-w-[430px] border-b border-[#EDF0F5] bg-white sm:shadow-[0_0_0_1px_#DCE2EC]"
    >
      <div className="flex h-[60px] w-full items-center justify-between gap-3 px-4">
        {/* Left: Official HDFC Bank square logo asset + Merchant identity */}
        <div className="flex min-w-0 items-center gap-3">
          {/* Exact uploaded original asset (idRmJCluhr, 798x798 JPEG) — 1:1 ratio, unaltered */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white">
            <img
              src={HDFC_LOGO_SRC}
              alt="HDFC Bank"
              width={40}
              height={40}
              referrerPolicy="no-referrer"
              className="h-10 w-10 aspect-square object-contain"
            />
          </div>

          {/* Merchant name & location label matching SmartHub compact hierarchy */}
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
              {MERCHANT_IDENTITY.name}
            </p>
            <p className="truncate text-[12px] font-medium text-[#5B6472] mt-0.5">
              {MERCHANT_IDENTITY.locationsLabel}
            </p>
          </div>
        </div>

        {/* Right: Help (?) and Notification bell icon actions */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onHelpClick}
            aria-label="Help and Support"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] active:bg-[#E7EBF2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <MessageCircleQuestion className="h-[21px] w-[21px]" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label="Notifications"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] active:bg-[#E7EBF2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <Bell className="h-[21px] w-[21px]" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </header>
  );
}
