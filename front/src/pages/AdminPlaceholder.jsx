import { Link, useLocation } from "react-router";
import { t } from "@i18n";

const NAV_ITEMS = [
{ key: "dashboard", label: "Dashboard", path: "/admin/dashboard" },
{ key: "films", label: "Gestion Films", path: "/admin/films" },
{ key: "jury", label: "Comite", path: "/admin/jury" },
{ key: "results", label: "Resultats & Classement", path: "/admin/results" },
{ key: "events", label: "Evenements", path: "/admin/events" },
{ key: "settings", label: "Configuration", path: "/admin/settings" }];


const getActiveLabel = (pathname) => {
  const match = NAV_ITEMS.find((item) => item.path === pathname);
  return match?.label || "Admin";
};

export default function AdminPlaceholder() {
  const location = useLocation();
  const activeLabel = t(getActiveLabel(location.pathname));

  return (
    <div className="min-h-screen w-full bg-white text-[#1E1E1E] ">
      <div className="flex min-h-screen w-full bg-[#EFF0F4] ">
        <aside className="flex w-[400px] flex-col gap-6 border-r border-[#D1D1D1] bg-[#282828] px-9 py-9 text-white max-[475px]: bg-amber-300">
          <div className="inline-flex items-center justify-center rounded-xl bg-[#246BAD] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.12em]">
            {t("MARS.A.I")}
          </div>

          <nav className="mt-6 flex flex-col gap-4">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.key}
                  to={item.path}
                  className={`flex items-center gap-5 rounded-[20px] px-7 py-5 text-left text-xs font-extrabold uppercase tracking-[0.2em] transition ${
                  isActive ?
                  "bg-[#246BAD] text-white" :
                  "text-[#64748B] hover:bg-white/5"}`
                  }>

                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${
                    isActive ? "bg-white/20" : "bg-white/10"}`
                    }>

                    <span className="h-4 w-4 rounded-[4px] border border-white/60" />
                  </span>
                  {t(item.label)}
                </Link>);

            })}
          </nav>
        </aside>

        <main className="flex-1 bg-[#F2F3F5] px-8 py-10">
          <div className="mx-auto flex w-full max-w-[800px] flex-col gap-10">
            <header className="flex flex-wrap items-start justify-between gap-6">
              <div className="text-center">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#94A3B8]">
                  {t("Back-office officiel")}
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="text-center">
                  <div className="text-sm font-extrabold uppercase tracking-[0.06em] text-[#282828]">
                    {t("Administrateur")}
                  </div>
                  <div className="text-sm font-extrabold text-[#246BAD]">
                    {t("admin@email.com")}
                  </div>
                </div>
                <div className="h-10 w-10 rounded-lg bg-white shadow-sm" />
              </div>
            </header>

            <section className="space-y-4">
              <div className="flex items-center gap-4 text-[#FF5845]">
                <span className="h-2 w-2 rounded-full bg-[#FF5845]" />
                <p className="text-sm font-bold uppercase tracking-[0.24em]">
                  {t("Admin Management")}
                </p>
              </div>
              <h1 className="text-5xl font-extrabold uppercase text-[#282828]">
                {activeLabel}
              </h1>
              <p className="max-w-2xl text-lg text-[#626262]">
                {t("Cette section est en cours de construction. Le tableau sera\n                branche prochainement par l\u2019equipe admin.")}
              
              </p>
              <div className="rounded-[24px] border border-dashed border-[#D5DAE1] bg-white px-6 py-10 text-center text-sm font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Contenu a venir")}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>);

}
