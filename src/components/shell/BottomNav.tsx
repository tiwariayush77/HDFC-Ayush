import {
  BarChart2,
  IndianRupee,
  Landmark,
  ReceiptText,
  User,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SHELL_NAV_ITEMS, type NavTabId } from '../../types/shell';

interface BottomNavProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
}

function renderTabIcon(id: NavTabId, isActive: boolean) {
  const stroke = isActive ? '#082468' : '#7B8494';
  const strokeWidth = isActive ? 2.1 : 1.75;

  switch (id) {
    case 'bizview':
      return (
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-[7px] border transition-colors duration-150 ${
            isActive
              ? 'border-[#082468] bg-[#EEF2FA]'
              : 'border-[#9BA3B0] bg-transparent'
          }`}
        >
          <BarChart2 className="h-3.5 w-3.5" color={stroke} strokeWidth={strokeWidth} />
        </span>
      );
    case 'transaction':
      return (
        <ReceiptText
          className="h-[21px] w-[21px]"
          color={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case 'settlements':
      return (
        <Landmark
          className="h-[21px] w-[21px]"
          color={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case 'profile':
      return (
        <User
          className="h-[21px] w-[21px]"
          color={stroke}
          strokeWidth={strokeWidth}
        />
      );
    default:
      return null;
  }
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  const { t } = useLanguage();

  return (
    <nav
      data-tour-safe-bottom="true"
      aria-label={t.nav.primaryAria}
      className="fixed bottom-0 inset-x-0 z-40 mx-auto w-full max-w-[430px] border-t border-[#E6EAF2] bg-white pb-safe shadow-[0_-2px_12px_rgba(16,24,40,0.05)] sm:shadow-[0_-2px_12px_rgba(16,24,40,0.05),0_0_0_1px_#DCE2EC]"
    >
      <div className="grid min-h-[64px] w-full grid-cols-5 items-end px-0.5">
        {SHELL_NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const label = t.nav[item.id];

          if (item.id === 'payments') {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="group relative flex h-full min-h-[64px] flex-col items-center justify-end px-0.5 pb-1.5 pt-6 focus-visible:outline-none"
              >
                {/* Elevated central circular Payments ₹ button protruding above bar */}
                <span
                  className={`absolute -top-[22px] flex h-[54px] w-[54px] items-center justify-center rounded-full border transition-transform duration-150 group-active:scale-95 ${
                    isActive
                      ? 'border-[#1349C5] bg-[#EEF3FC] shadow-[0_4px_12px_rgba(19,73,197,0.18)]'
                      : 'border-[#E6EAF2] bg-[#F4F6FA] shadow-[0_3px_10px_rgba(16,24,40,0.08)] group-hover:border-[#CBD4E3]'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-[1.75px] transition-colors duration-150 ${
                      isActive
                        ? 'border-[#082468] text-[#082468] bg-white'
                        : 'border-[#7B8494] text-[#5B6472] bg-white/80'
                    }`}
                  >
                    <IndianRupee className="h-[17px] w-[17px]" strokeWidth={2} />
                  </span>
                </span>

                <span
                  className={`max-w-full truncate text-center text-[10.5px] leading-tight transition-colors duration-150 ${
                    isActive
                      ? 'font-semibold text-[#082468]'
                      : 'font-medium text-[#7B8494]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="flex h-full min-h-[64px] flex-col items-center justify-end gap-1 px-0.5 pb-1.5 transition-opacity duration-150 active:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1349C5]/35"
            >
              <span className="flex h-6 items-center justify-center">
                {renderTabIcon(item.id, isActive)}
              </span>
              <span
                className={`max-w-full truncate text-center text-[10.5px] leading-tight transition-colors duration-150 ${
                  isActive
                    ? 'font-semibold text-[#082468]'
                    : 'font-medium text-[#7B8494]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
