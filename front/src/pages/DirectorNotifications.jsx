import { useEffect, useState } from "react";
import { Link } from "react-router";
import useNotifications from "../hooks/useNotifications";
import NotificationToasts from "../component/NotificationToasts";
import { t } from "@i18n";

const TYPE_META = {
  INFO: {
    label: "Info",
    badge: "bg-[#D1FAE4] text-[#15803D]",
    border: "border-[#C7F3DE]"
  },
  WARNING: {
    label: "Moderation",
    badge: "bg-[#FFEEEC] text-[#FF5845]",
    border: "border-[#FFD6D1]"
  },
  ERROR: {
    label: "Alerte",
    badge: "bg-[#FEE2E2] text-[#B91C1C]",
    border: "border-[#FBCACA]"
  }
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const StatCard = ({ value, label, meta }) =>
<div className="flex flex-col gap-3 rounded-[24px] border border-[#D5DAE1] bg-white px-6 py-5 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
    <div className="text-3xl font-extrabold uppercase text-[#1E1E1E]">
      {value}
    </div>
    <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
      {label}
    </div>
    {meta ?
  <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#333333]">
        {meta}
      </div> :
  null}
  </div>;


export default function DirectorNotifications() {
  const storedUserId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId =
  new URLSearchParams(window.location.search).get("user_id") ||
  storedUserId ||
  "";
  const [directorProfile, setDirectorProfile] = useState(null);

  const {
    notifications,
    toasts,
    loading,
    error,
    lastUpdated,
    unreadCount,
    refresh,
    markRead,
    markAllRead,
    dismissToast
  } = useNotifications({ userId });

  useEffect(() => {
    const loadProfile = async () => {
      if (!userId) {
        setDirectorProfile(null);
        return;
      }
      try {
        const response = await fetch(
          `/api/director-profiles/${encodeURIComponent(userId)}`
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        setDirectorProfile(payload || null);
      } catch {
        setDirectorProfile(null);
      }
    };
    loadProfile();
  }, [userId]);

  return (
    <div className="min-h-screen w-full bg-white text-[#1E1E1E]">
      <div className="flex min-h-screen w-full bg-[#EFF0F4]">
        <aside className="flex w-[360px] flex-col gap-6 border-r border-[#D1D1D1] bg-[#282828] px-9 py-9 text-white">
          <div className="inline-flex items-center justify-center rounded-xl bg-[#246BAD] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.12em]">
            {t("MARS.A.I")}
          </div>

          <nav className="mt-6 flex flex-col gap-4">
            <Link
              to="/director"
              className="flex items-center gap-5 rounded-[20px] px-7 py-5 text-left text-xs font-extrabold uppercase tracking-[0.2em] text-[#64748B] transition hover:bg-white/5">

              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/10">
                <span className="h-4 w-4 rounded-[4px] border border-white/60" />
              </span>
              {t("Dashboard")}
            </Link>
            <Link
              to={`/director/notifications?user_id=${encodeURIComponent(userId)}`}
              className="flex items-center gap-5 rounded-[20px] bg-[#246BAD] px-7 py-5 text-left text-xs font-extrabold uppercase tracking-[0.2em] text-white transition">

              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-white/20">
                <span className="h-4 w-4 rounded-[4px] border border-white/60" />
              </span>
              {t("Notifications")}
            </Link>
          </nav>

          <div className="mt-auto rounded-[24px] border border-white/10 bg-white/5 p-6 text-xs uppercase tracking-[0.18em] text-[#A9B1BF]">
            {t("Acces rapide aux alertes de selection officielle et moderation.")}
          </div>
        </aside>

        <main className="flex-1 px-8 py-10">
          <header className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#64748B]">
                {t("Realisateur")}
              </div>
              <h1 className="mt-3 text-4xl font-extrabold uppercase text-[#1E1E1E]">
                {t("Notifications")}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#5B6675]">
                {t("Les selections officielles apparaissent uniquement apres validation\n                finale. Les emails sont envoyes en meme temps que les pop-ups.")}
              
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => refresh({ isPoll: false })}
                className="rounded-full border border-[#1E1E1E] px-5 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-white">
                {t("Actualiser")}
              
              </button>
              <Link
                to={`/director${userId ? `?user_id=${encodeURIComponent(userId)}` : ""}`}
                className="flex items-center gap-3 rounded-full bg-white px-4 py-2 shadow-sm transition hover:bg-[#F8FAFC]">

                <div className="h-9 w-9 overflow-hidden rounded-full bg-[#E2E8F0]">
                  {directorProfile?.avatar_url ?
                  <img
                    src={directorProfile.avatar_url}
                    alt=""
                    className="h-full w-full object-cover" /> :

                  null}
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1E1E1E]">
                  {directorProfile?.first_name || directorProfile?.last_name ?
                  `${directorProfile?.first_name ?? ""} ${directorProfile?.last_name ?? ""}`.trim() : t("Realisateur")
                  }
                </span>
              </Link>
            </div>
          </header>

          <section className="mt-10 grid gap-5 md:grid-cols-3">
            <StatCard
              value={unreadCount}
              label="Notifications non lues"
              meta="Pop-up actif" />

            <StatCard
              value="10s"
              label="Frequence de mise a jour"
              meta={lastUpdated ? `Dernier refresh ${formatDate(lastUpdated)}` : "En cours"} />

            <StatCard
              value="Email"
              label="Canal d'alerte"
              meta="Synchronise avec les pop-up" />

          </section>

          <section className="mt-10 rounded-[32px] border border-[#D5DAE1] bg-white p-6 shadow-[0_12px_28px_rgba(0,0,0,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold uppercase tracking-[0.12em] text-[#1E1E1E]">
                  {t("Flux complet")}
                </h2>
                <p className="mt-2 text-xs text-[#64748B]">
                  {t("Tous les evenements pour vos films, avec statut de lecture.")}
                </p>
              </div>
              <button
                type="button"
                onClick={markAllRead}
                className="rounded-full bg-[#246BAD] px-5 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:bg-[#1E4F7A]">
                {t("Tout marquer lu")}
              
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {loading ?
              <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#64748B]">
                  {t("Chargement des notifications...")}
                </div> :
              null}
              {error ?
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-sm text-red-700">
                  {error}
                </div> :
              null}
              {!loading && !error && notifications.length === 0 ?
              <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#64748B]">
                  {t("Aucune notification pour le moment.")}
                </div> :
              null}

              {notifications.map((notif, index) => {
                const meta = TYPE_META[notif.type] || TYPE_META.INFO;
                const isRead = Boolean(notif.read_at);
                return (
                  <div
                    key={notif.id}
                    className={`notification-card flex flex-col gap-4 rounded-2xl border ${meta.border} bg-white px-5 py-5 shadow-[0_6px_16px_rgba(0,0,0,0.06)]`}
                    style={{ animationDelay: `${Math.min(index, 6) * 80}ms` }}>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] ${meta.badge}`}>

                          {meta.label}
                        </span>
                        {isRead ?
                        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#64748B]">
                            {t("Lu")}
                          </span> :

                        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1E1E1E]">
                            {t("Nouveau")}
                          </span>
                        }
                      </div>
                      <span className="text-xs text-[#64748B]">
                        {formatDate(notif.created_at)}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#1E1E1E]">
                        {notif.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#4B4440]">
                        {notif.content}
                      </p>
                    </div>
                    {!isRead ?
                    <div>
                        <button
                        type="button"
                        onClick={() => markRead(notif.id)}
                        className="rounded-full border border-[#1E1E1E] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-white">
                          {t("Marquer comme lu")}
                        
                      </button>
                      </div> :
                    null}
                  </div>);

              })}
            </div>
          </section>
        </main>
      </div>

      <NotificationToasts toasts={toasts} onDismiss={dismissToast} />
    </div>);

}