import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Film, ShieldUser, Menu, Undo2 } from "lucide-react";
import { t } from "@i18n";

const normalizeStatus = (value) =>
String(value ?? "").
normalize("NFD").
replace(/[\u0300-\u036f]/g, "").
replace(/[_-]+/g, " ").
replace(/\s+/g, " ").
trim().
toLowerCase();

const NOT_SEEN_STATUSES = new Set([
"pending",
"submitted",
"not seen",
"non visionnee",
"non visionne"]
);
const TO_DISCUSS_STATUSES = new Set([
"to discuss",
"to_discuss",
"a discuter",
"discussion"]
);
const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const getStatusGroup = (film) => {
  const status = normalizeStatus(film?.selection_status ?? film?.status);
  if (SELECTED_STATUSES.has(status)) return "selected";
  if (REFUSED_STATUSES.has(status)) return "refused";
  if (TO_DISCUSS_STATUSES.has(status)) return "toDiscuss";
  if (film?.tri_list_id) return "toDiscuss";
  if (NOT_SEEN_STATUSES.has(status) || !status) return "notSeen";
  return "notSeen";
};

const groupFilms = (films) =>
films.reduce(
  (acc, film) => {
    const group = getStatusGroup(film);
    acc[group].push(film);
    return acc;
  },
  { notSeen: [], toDiscuss: [], selected: [], refused: [] }
);

const STATUS_META = {
  notSeen: { label: "Non visionnee", badge: "bg-[#F1F5F9] text-[#64748B]" },
  toDiscuss: { label: "A discuter", badge: "bg-[#FFEEEC] text-[#FF5845]" },
  selected: { label: "Selectionne", badge: "bg-[#D1FAE4] text-[#15803D]" },
  refused: { label: "Refusee", badge: "bg-[#FEE2E2] text-[#B91C1C]" }
};

const NAV_ITEMS = [
{ key: "dashboard", label: "Dashboard", tab: null },
{ key: "remaining", label: "Films a evaluer", tab: "remaining" },
{ key: "toDiscuss", label: "A discuter", tab: "toDiscuss" },
{ key: "selected", label: "Selectionnes", tab: "selected" },
{ key: "refused", label: "Refuses", tab: "refused" }];


const images = {

}

const StatCard = ({
  iconTone,
  pillTone,
  pillText,
  value,
  label,
  meta,
  progress,
  progressTone,
  dark

}) =>
  <div
    className={`flex flex-col gap-4 rounded-[24px] border border-[#D5DAE1] px-8 py-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)] ${dark ? "bg-[#282828] text-white" : "bg-white text-[#1E1E1E]"
      }`}>
    <div className="flex items-center justify-between">
      <div className={`flex h-12 w-12 items-center justify-center rounded-[10px] ${iconTone}`}>
        <Film size={70}  />
        </div>
      {pillText ? (
        <div
          className={`rounded-full px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] ${
            pillTone || "bg-[#F1F5F9] text-[#246BAD]"
          }`}
        >
          {pillText}
        </div>
      ) : null}
    </div>
    <div>
      <div className="text-3xl font-extrabold uppercase">{value}</div>
      <div className={`mt-2 text-[11px] font-extrabold uppercase tracking-[0.16em] ${dark ? "text-[#94A3B8]" : "text-[#64748B]"}`}>
        {label}
      </div>
    </div>
    {meta ?
  <div className={`text-[11px] font-extrabold uppercase tracking-[0.16em] ${dark ? "text-white" : "text-[#333333]"}`}>
        {meta}
      </div> :
  null}
    {typeof progress === "number" ?
  <div className="mt-1 h-3 w-full rounded-full bg-[#F2F3F5]">
        <div
      className={`h-3 rounded-full ${progressTone || "bg-[#246BAD]"}`}
      style={{ width: `${Math.min(progress, 100)}%` }} />

      </div> :
  null}
  </div>


export default function ComiteDashboard() {
  const [data, setData] = useState({ counts: null, films: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lists, setLists] = useState([]);
  const [activeTab, setActiveTab] = useState("remaining");
  const [activeNav, setActiveNav] = useState("dashboard");
  const navigate = useNavigate();
  const filmSectionRef = useRef(null);

  const storedUserId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId =
  new URLSearchParams(window.location.search).get("user_id") ||
  storedUserId ||
  "2";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [dashboardRes, listsRes] = await Promise.all([
        fetch(`/api/jury-profiles/dashboard?user_id=${encodeURIComponent(userId)}`),
        fetch(`/api/comite-lists?user_id=${encodeURIComponent(userId)}`)]
        );

        if (!dashboardRes.ok) throw new Error(`HTTP ${dashboardRes.status}`);
        const payload = await dashboardRes.json();
        setData(payload);

        if (!listsRes.ok) throw new Error(`HTTP ${listsRes.status}`);
        const listsPayload = await listsRes.json();
        setLists(listsPayload?.lists || []);
      } catch (err) {
        setError(err.message || "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const groups = useMemo(() => groupFilms(data?.films || []), [data]);
  const customLists = useMemo(
    () => (lists || []).filter((list) => !list.is_default),
    [lists]
  );
  const listTabs = useMemo(() => {
    const items = {};
    customLists.forEach((list) => {
      items[`list:${list.id}`] = (data?.films || []).filter(
        (film) => film.tri_list_id === list.id
      );
    });
    return items;
  }, [customLists, data]);
  const counts = useMemo(() => {
    const safeCounts = data?.counts || {};
    return {
      notSeen: safeCounts.notSeen ?? groups.notSeen.length,
      toDiscuss: safeCounts.toDiscuss ?? groups.toDiscuss.length,
      selected: safeCounts.selected ?? groups.selected.length,
      refused: safeCounts.refused ?? groups.refused.length
    };
  }, [data, groups]);

  const remainingFilms = useMemo(
    () => [...groups.notSeen, ...groups.toDiscuss],
    [groups]
  );

  const tabItems = {
    remaining: remainingFilms,
    notSeen: groups.notSeen,
    toDiscuss: groups.toDiscuss,
    selected: groups.selected,
    refused: groups.refused,
    ...listTabs
  };

  const total = counts.notSeen + counts.toDiscuss + counts.selected + counts.refused;
  const completed = counts.selected + counts.refused;
  const progress = total > 0 ? Math.round(completed / total * 100) : 0;

  const handleNavClick = (item) => {
    setActiveNav(item.key);
    if (item.tab) {
      setActiveTab(item.tab);
    }
    if (item.key === "remaining") {
      navigate(`/test?user_id=${encodeURIComponent(userId)}`);
      return;
    }
    if (item.key === "dashboard") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      filmSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/login");
  };
  const Submit = () => {
    navigate("/admin/dashboard");
  };

  const open = () =>{
    const bar = document.getElementById("bar")
    bar.classList.toggle("ml-80")
    console.log("rhahim")


  }
  return (
    <div className="min-h-screen w-full bg-white text-[#1E1E1E]">
      <div id="bar" className="flex min-h-screen w-full bg-[#EFF0F4]" >
        <aside className="flex w-[400px] flex-col gap-6 border-r border-[#D1D1D1] bg-[#282828] px-9 py-9 text-white max-[475px]:-ml-80  ">
          <button
          onClick={open}
          >
            {/* <Undo2 className="min-[1028px]:hidden"/> */}
          </button>
          <div className="inline-flex items-center justify-center rounded-xl bg-[#246BAD] px-5 py-3 text-sm font-extrabold uppercase tracking-[0.12em] ">
            {t("MARS.A.I")}
          </div>

          <nav className="mt-6 flex flex-col gap-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`flex items-center gap-5 rounded-[20px] px-7 py-5 text-left text-xs font-extrabold uppercase tracking-[0.2em] transition ${isActive ?
                  "bg-[#246BAD] text-white" :
                  "text-[#64748B] hover:bg-white/5"}`
                  }>

                  {/* <span
                      className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${isActive ? "bg-white/20" : "bg-white/10"
                        }`}
                     >
                      <span className="h-4 w-4 rounded-[4px] border border-white/60" />
                     </span> */}
                  <Film />
                  {item.label}
                </button>);

            })}
          </nav>
        </aside>

        <main className="flex-1 bg-[#F2F3F5] px-10 py-12">
            <button
          onClick={open}
          >
            <Menu className="min-[1028px]:hidden"/>
          </button>
          <div className="flex w-full flex-col gap-10">
            <header className="flex items-start justify-between">
              <div className="w-12" />
              <div className="flex flex-col items-center gap-2 text-center">
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#94A3B8] max-[475px]:hidden ">
                  {t("Back-office officiel")}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-extrabold uppercase tracking-[0.06em] text-[#282828]">
                    {t("Comite")}
                  </p>
                  <p className="text-sm font-extrabold text-[#246BAD]">{t("comite@email.com")}</p>
                </div>
                {/* <div className="h-10 w-10 rounded-lg bg-[#E2E8F0]" /> */}
                <ShieldUser size={50} />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-slate-300 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500 hover:border-slate-400 hover:text-slate-600">
                  {t("Deconnexion")}
                
                </button>
              </div>
            </header>

            <section className="flex flex-col gap-8">
              <div className="flex items-center gap-4 text-base font-bold uppercase tracking-[0.24em] text-[#FF5845]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#FF5845]" />
                {t("Comite management")}
              </div>

              <div>
                <h1 className="text-4xl font-extrabold uppercase text-[#282828] sm:text-5xl">
                  {t("Vue d'ensemble")}
                </h1>
                <p className="mt-4 text-lg text-[#626262]">
                  {t("Analyse rapide des films restants a evaluer et des decisions prises.")}
                </p>
              </div>


              <button
                type="button"
                onClick={Submit}
                className="rounded-full border border-slate-300 px-4 py-2 text-[40px] font-extrabold uppercase tracking-[0.2em] text-slate-500 hover:border-slate-400 hover:text-slate-600">
                {t("Demander un film")}
              </button>

              <div className="grid gap-8 md:grid-cols-2">
                <StatCard
                  iconTone="bg-[#F1F5F9]"
                  icon={Film}
                  pillTone="bg-[#F1F5F9] text-[#246BAD]"
                  pillText={`Objectif : ${total || 0}`}
                  value={completed}
                  label="Films evalues par le comite"
                  meta={`${progress}% complete`}
                  progress={progress}
                  progressTone="bg-[#246BAD]" />


                
                  <StatCard
                  iconTone="bg-[#FFEEEC]"
                  value={`${completed}/${total || 0}`}
                  label="Membres du comite ayant finalise leur lot"
                  meta={completed === total ? "Deliberation terminee" : "En cours de deliberation"}
                  progress={progress}
                  progressTone="bg-[#FF5845]" />

              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <StatCard
                  iconTone="bg-[#D1FAE4]"
                  value={counts.toDiscuss}
                  label="Films a discuter"
                  meta="Revoir ensemble" />

                <StatCard
                  iconTone="bg-[#F1F5F9]"
                  value={counts.notSeen}
                  label="Films non visionnes"
                  meta="A evaluer" />

              </div>

              <StatCard
                iconTone="bg-[#3E3E3E]"
                value={`${progress}%`}
                label="Avancement global"
                meta={`${completed} decisions sur ${total || 0} films`}
                dark
                progress={progress}
                progressTone="bg-[#246BAD]" />


              <div className="rounded-[24px] border border-[#D5DAE1] bg-white px-8 py-6 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-extrabold uppercase text-[#282828]">
                      {t("Films a evaluer")}
                    </h2>
                    <p className="mt-2 text-sm font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                      {t("Selectionnes ou refuses = retires de la liste")}
                    </p>
                  </div>
                  {loading ?
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#94A3B8]">
                      {t("Chargement...")}
                    </span> :
                  null}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {[
                  { key: "remaining", label: `A evaluer (${remainingFilms.length})` },
                  { key: "notSeen", label: "Non visionnee" },
                  { key: "toDiscuss", label: "A discuter" },
                  { key: "selected", label: "Selectionnes" },
                  { key: "refused", label: "Refuses" },
                  ...customLists.map((list) => ({
                    key: `list:${list.id}`,
                    label: `${list.name} (${listTabs[`list:${list.id}`]?.length ?? 0})`
                  }))].
                  map((tab) =>
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.key);
                      if (["remaining", "toDiscuss", "selected", "refused"].includes(tab.key)) {
                        setActiveNav(tab.key);
                      } else {
                        setActiveNav("remaining");
                      }
                    }}
                    className={`rounded-full px-5 py-2 text-xs font-extrabold uppercase tracking-[0.2em] ${activeTab === tab.key ?
                    "bg-[#246BAD] text-white" :
                    "bg-[#F1F5F9] text-[#64748B]"}`
                    }>

                      {tab.label}
                    </button>
                  )}
                </div>

                {error ?
                <div className="mt-4 rounded-2xl border border-[#FECACA] bg-[#FEE2E2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#B91C1C]">
                    {t("Erreur API :")} {error}
                  </div> :
                null}

                <div ref={filmSectionRef} className="mt-6 space-y-4">
                  {tabItems[activeTab].length === 0 ?
                  <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#94A3B8]">
                      {t("Aucun film dans cette section.")}
                    </div> :

                  tabItems[activeTab].map((film) =>
                  <div
                    key={film.id ?? film.title}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                    navigate(`/test?user_id=${encodeURIComponent(userId)}&film_id=${film.id}`)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        navigate(`/test?user_id=${encodeURIComponent(userId)}&film_id=${film.id}`);
                      }
                    }}
                    className="flex cursor-pointer items-start justify-between gap-6 rounded-2xl border border-[#D5DAE1] bg-white px-5 py-4 transition hover:border-[#246BAD]/50 hover:bg-[#F8FAFC]">

                        <div>
                          <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#282828]">
                            {film.title || t("Film sans titre")}
                          </p>
                          <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                            {film.tri_list_name ? `Liste : ${film.tri_list_name}` : t("Sans liste")}
                          </p>
                        </div>
                        <span
                      className={`rounded-full px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] ${STATUS_META[getStatusGroup(film)].badge}`
                      }>

                          {STATUS_META[getStatusGroup(film)].label}
                        </span>
                      </div>
                  )
                  }
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>);

}