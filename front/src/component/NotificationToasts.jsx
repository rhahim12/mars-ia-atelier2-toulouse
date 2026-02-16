import { t } from "@i18n";const TYPE_META = {
  INFO: {
    label: "Info",
    badge: "bg-[#D1FAE4] text-[#15803D]"
  },
  WARNING: {
    label: "Moderation",
    badge: "bg-[#FFEEEC] text-[#FF5845]"
  },
  ERROR: {
    label: "Alerte",
    badge: "bg-[#FEE2E2] text-[#B91C1C]"
  }
};

export default function NotificationToasts({ toasts, onDismiss }) {
  if (!toasts?.length) return null;

  return (
    <div className="fixed right-6 top-6 z-50 flex w-[320px] max-w-[90vw] flex-col gap-3">
      {toasts.map((toast) => {
        const meta = TYPE_META[toast.type] || TYPE_META.INFO;
        return (
          <div
            key={toast.id}
            className="notification-toast rounded-2xl border border-white/70 bg-white px-4 py-4 shadow-[0_18px_40px_rgba(28,26,23,0.16)]">

            <div className="flex items-center justify-between gap-3">
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${meta.badge}`}>

                {meta.label}
              </span>
              <button
                type="button"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C7C74] hover:text-[#1C1A17]"
                onClick={() => onDismiss?.(toast.id)}>
                {t("Fermer")}
              
              </button>
            </div>
            <h4 className="mt-3 text-sm font-semibold text-[#1C1A17]">
              {toast.title}
            </h4>
            <p className="mt-1 text-xs text-[#4B4440]">{toast.content}</p>
          </div>);

      })}
    </div>);

}