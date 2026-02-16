import { useEffect, useMemo, useState } from "react";
import { Users, Zap, Settings, RefreshCw, UserPlus, Hash } from "lucide-react";
import { manualAssignSchema } from "../../validation/schemas.js";
import { t } from "@i18n";

const DEFAULT_MEMBER_COLOR = "#64748b";
const COMPLETED_COLOR = "#22f2a2";

const toInitial = (value) => {
  if (!value) return "A";
  return String(value).trim().charAt(0).toUpperCase();
};

const toDisplayName = (user) => {
  if (!user) return "Membre";
  if (user.fullname) return user.fullname;
  if (user.name) return user.name;
  if (user.email) return user.email.split("@")[0];
  return `Membre ${user.id ?? ""}`.trim();
};

const parseIdList = (value) =>
String(value || "").
split(",").
map((item) => item.trim()).
filter(Boolean).
map((item) => Number(item)).
filter((item) => Number.isFinite(item));

const ProgressBar = ({ percent, tone }) =>
<div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
    <div
    className="h-2 rounded-full transition-all duration-500 ease-out"
    style={{
      width: `${Math.min(percent, 100)}%`,
      background: `linear-gradient(90deg, ${tone || "#00f2ff"}, ${tone === COMPLETED_COLOR ? "#22f2a2" : "#a855f7"})`,
      boxShadow: `0 0 10px ${tone || "#00f2ff"}40`
    }} />

  </div>;


export default function ComiteDistributionPanel({ showHeader = true }) {
  const [members, setMembers] = useState([]);
  const [films, setFilms] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [manualMember, setManualMember] = useState("");
  const [manualCount, setManualCount] = useState("10");
  const [manualFilmIds, setManualFilmIds] = useState("");

  const totalFilms = films.length;
  const adminId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;

  const validFilmIds = useMemo(() => new Set(films.map((film) => film.id)), [films]);
  const validAssignments = useMemo(
    () => assignments.filter((item) => validFilmIds.has(item?.film_id)),
    [assignments, validFilmIds]
  );

  const assignedFilmIds = useMemo(() => {
    const ids = new Set();
    validAssignments.forEach((item) => {
      if (item?.film_id != null) ids.add(item.film_id);
    });
    return ids;
  }, [validAssignments]);

  const unassignedFilms = useMemo(() => {
    if (!films.length) return [];
    return films.
    map((film) => film.id).
    filter((id) => !assignedFilmIds.has(id));
  }, [films, assignedFilmIds]);

  const membersWithStats = useMemo(() => {
    return members.map((member) => {
      const assignedCount = validAssignments.filter(
        (item) => item.comite_member_id === member.id
      ).length;
      const total = totalFilms || 0;
      const percent = total ? Math.round(assignedCount / total * 100) : 0;
      return {
        id: member.id,
        name: toDisplayName(member),
        email: member.email,
        initial: toInitial(toDisplayName(member)),
        activity: assignedCount === total && total > 0 ? "Termine" : "il y a 2h",
        assigned: assignedCount,
        total,
        percent,
        color: assignedCount === total && total > 0 ? COMPLETED_COLOR : DEFAULT_MEMBER_COLOR
      };
    });
  }, [members, validAssignments, totalFilms]);

  const assignedUniqueCount = assignedFilmIds.size;

  const fetchData = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const [usersRes, filmsRes, assignmentsRes] = await Promise.all([
      fetch("/api/users"),
      fetch("/api/films"),
      fetch("/api/admin/comite-assignments", {
        headers: { "x-user-id": adminId || "1" }
      })]
      );

      if (!usersRes.ok) throw new Error(`HTTP ${usersRes.status}`);
      if (!filmsRes.ok) throw new Error(`HTTP ${filmsRes.status}`);
      if (!assignmentsRes.ok) throw new Error(`HTTP ${assignmentsRes.status}`);

      const users = await usersRes.json();
      const filmsData = await filmsRes.json();
      const assignmentsData = await assignmentsRes.json();

      const comiteMembers = (users || []).filter((user) =>
      ["comite", "jury"].includes(String(user.role || "").toLowerCase())
      );
      setMembers(comiteMembers);
      setFilms(filmsData || []);
      setAssignments(assignmentsData?.assignments || []);
      if (comiteMembers.length && !manualMember) {
        setManualMember(comiteMembers[0].id);
      }
    } catch (err) {
      setError(err.message || "Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAutoAssign = async () => {
    if (!members.length) {
      setError("Aucun membre du comite disponible.");
      return;
    }
    if (!unassignedFilms.length) {
      setError("Aucun film disponible pour attribution.");
      return;
    }
    setActionLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/comite-assignments/auto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": adminId || "1"
        },
        body: JSON.stringify({
          comite_member_ids: members.map((member) => member.id),
          film_ids: unassignedFilms
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setMessage(
        `Attribution automatique: ${payload?.total?.created ?? 0} films assignes.`
      );
      await fetchData();
    } catch (err) {
      setError(err.message || "Erreur attribution automatique");
    } finally {
      setActionLoading(false);
    }
  };

  const handleManualAssign = async () => {
    if (!manualMember) {
      setError("Choisis un membre du comite.");
      return;
    }
    setActionLoading(true);
    setError("");
    setMessage("");
    try {
      const parsed = manualAssignSchema.safeParse({
        memberId: manualMember,
        count: manualCount,
        filmIdsRaw: manualFilmIds
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues?.[0]?.message || "Données invalides.");
      }

      const { memberId, count, filmIdsRaw } = parsed.data;
      const hasManualList = Boolean(filmIdsRaw);
      const parsedIds = hasManualList ? parseIdList(filmIdsRaw) : [];

      if (!members.some((member) => Number(member.id) === memberId)) {
        throw new Error("Membre invalide.");
      }

      if (hasManualList && !parsedIds.length) {
        throw new Error("Liste d'IDs invalide.");
      }

      const uniqueManualIds = Array.from(new Set(parsedIds));
      const validManualIds = uniqueManualIds.filter((id) => validFilmIds.has(id));

      if (hasManualList && !validManualIds.length) {
        throw new Error("Aucun ID de film valide.");
      }

      const filmIds = hasManualList ?
      validManualIds :
      unassignedFilms.slice(0, count);

      if (!filmIds.length) {
        throw new Error("Aucun film disponible pour attribution.");
      }

      const response = await fetch("/api/admin/comite-assignments/manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": adminId || "1"
        },
        body: JSON.stringify({
          comite_member_id: memberId,
          film_ids: filmIds
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setMessage(
        `Attribution manuelle: ${payload?.total?.created ?? 0} films assignes.`
      );
      await fetchData();
    } catch (err) {
      setError(err.message || "Erreur attribution manuelle");
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetAssignments = async () => {
    setActionLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/comite-assignments/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": adminId || "1"
        },
        body: JSON.stringify({})
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setMessage(`Attributions reinitialisees : ${payload?.deleted ?? 0}.`);
      await fetchData();
    } catch (err) {
      setError(err.message || "Erreur reinitialisation");
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetManual = () => {
    setManualCount("10");
    setMessage("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {showHeader ?
      <section className="space-y-4">
          <div className="flex items-center gap-3 text-[#FF9FFC]">
            <span className="h-2 w-2 rounded-full bg-[#FF9FFC] animate-pulse" />
            <p className="text-xs font-semibold uppercase tracking-[0.24em]">
              {t("Admin Management")}
            </p>
          </div>
          <h1 className="text-3xl font-bold uppercase text-[#f1f5f9] tracking-wide" style={{ fontFamily: 'Orbitron, sans-serif' }}>
            {t("Distribution & Comit\xE9")}
          </h1>
          <p className="max-w-2xl text-sm text-[#64748b]">
            {t("G\xE9rez les lots de visionnage pour chaque membre du comit\xE9.")}
          </p>
        </section> :
      null}

      {/* Members Grid */}
      <section className="space-y-4">
        {membersWithStats.map((member, index) =>
        <div
          key={member.id}
          className="marsia-glass group flex flex-wrap items-center justify-between gap-6 rounded-2xl px-5 py-5 
                       border border-white/5 hover:border-white/10 transition-all duration-300"


          style={{ animationDelay: `${index * 100}ms` }}>

            <div className="flex items-center gap-5">
              {/* Avatar */}
              <div
              className="relative flex h-16 w-16 items-center justify-center rounded-xl text-2xl font-bold uppercase text-white 
                           transition-all duration-300 group-hover:scale-105"


              style={{
                background: member.color === COMPLETED_COLOR ?
                'linear-gradient(135deg, #22f2a2, #00f2ff)' :
                'linear-gradient(135deg, #3b82f6, #a855f7)',
                boxShadow: member.color === COMPLETED_COLOR ?
                '0 0 20px rgba(34, 242, 162, 0.3)' :
                '0 0 20px rgba(59, 130, 246, 0.3)'
              }}>

                {member.initial}
                {member.color === COMPLETED_COLOR &&
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#22f2a2] rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-[#0a0c11]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
              }
              </div>
              
              {/* Info */}
              <div className="space-y-1">
                <div className="text-base font-semibold text-[#f1f5f9]">
                  {member.name}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#64748b]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22f2a2]" />
                  {t("Activit\xE9 :")} {member.activity}
                </div>
              </div>
            </div>

            {/* Progress Section */}
            <div className="flex flex-1 items-center justify-end gap-6">
              <div className="w-64 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className={member.color === COMPLETED_COLOR ? 'text-[#22f2a2]' : 'text-[#00f2ff]'}>
                    {member.percent}{t("%")}
                  </span>
                  <span className="text-[#64748b]">
                    {member.assigned}{t("/")}{member.total} {t("films")}
                  </span>
                </div>
                <ProgressBar
                percent={member.percent}
                tone={member.color === COMPLETED_COLOR ? COMPLETED_COLOR : "#00f2ff"} />

              </div>
              
              {/* Status Indicator */}
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 ${
            member.color === COMPLETED_COLOR ?
            'bg-[#22f2a2]/10 border border-[#22f2a2]/30' :
            'bg-white/5 border border-white/10'}`
            }>
                <Users className={`w-5 h-5 ${
              member.color === COMPLETED_COLOR ? 'text-[#22f2a2]' : 'text-[#64748b]'}`
              } strokeWidth={1.5} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Action Cards */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Auto Distribution Card */}
        <div className="marsia-glass rounded-2xl p-6 border border-[#a855f7]/20 relative overflow-hidden">
          {/* Background glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[#a855f7]/20 to-transparent rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative flex items-start gap-4">
            <div className="p-3 rounded-xl bg-[#a855f7]/15 border border-[#a855f7]/30">
              <Zap className="w-5 h-5 text-[#a855f7]" strokeWidth={1.5} />
            </div>
            <div className="space-y-2 flex-1">
              <h2 className="text-xl font-bold text-[#f1f5f9]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                {t("Distribution Auto")}
              </h2>
              <p className="text-xs text-[#64748b] leading-relaxed">
                {t("L'algorithme r\xE9partit les films entre les membres du comit\xE9. Chaque film\n                peut \xEAtre assign\xE9 \xE0 plusieurs membres selon les r\xE8gles.")}
              
              </p>
            </div>
          </div>
          
          <div className="relative mt-6 space-y-3">
            <button
              type="button"
              onClick={handleAutoAssign}
              disabled={actionLoading || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl 
                         bg-gradient-to-r from-[#a855f7] to-[#3b82f6] px-6 py-3 
                         text-sm font-semibold text-white transition-all duration-300
                         hover:shadow-[0_0_30px_rgba(168,85,247,0.4)]
                         disabled:opacity-50 disabled:cursor-not-allowed">









              {actionLoading ?
              <RefreshCw className="w-4 h-4 animate-spin" /> :

              <Zap className="w-4 h-4" />
              }
              {actionLoading ? t("Attribution...") : t("Lancer l'attribution")}
            </button>
            <a
              href="#manual-assign"
              className="flex w-full items-center justify-center gap-2 rounded-xl 
                         border border-white/10 bg-white/[0.02] px-6 py-3 
                         text-sm font-medium text-[#94a3b8] transition-all duration-300
                         hover:bg-white/[0.05] hover:border-[#00f2ff]/30 hover:text-[#00f2ff]">







              <Settings className="w-4 h-4" />
              {t("Mode manuel")}
            </a>
          </div>
        </div>

        {/* Manual Assignment Card */}
        <div
          id="manual-assign"
          className="marsia-glass rounded-2xl p-6 border border-white/5">

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-[#00f2ff]/15 border border-[#00f2ff]/30">
              <UserPlus className="w-4 h-4 text-[#00f2ff]" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#f1f5f9]">
                {t("Attribution manuelle")}
              </h3>
              <p className="text-xs text-[#64748b]">
                {t("Associez un lot de films \xE0 un membre sp\xE9cifique")}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-[#64748b]">
                {t("Membre du comit\xE9")}
              </label>
              <select
                value={manualMember}
                onChange={(event) => setManualMember(event.target.value)}
                className="marsia-input w-full">

                {membersWithStats.map((member) =>
                <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                )}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-[#64748b]">
                {t("Nombre de films")}
              </label>
              <input
                type="number"
                min="1"
                value={manualCount}
                onChange={(event) => setManualCount(event.target.value)}
                className="marsia-input w-full" />

            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleManualAssign}
              disabled={actionLoading || loading}
              className="flex items-center gap-2 rounded-xl bg-[#00f2ff]/15 border border-[#00f2ff]/30 
                         px-5 py-2.5 text-sm font-medium text-[#00f2ff] transition-all duration-300
                         hover:bg-[#00f2ff]/25 hover:shadow-[0_0_20px_rgba(0,242,255,0.2)]
                         disabled:opacity-50 disabled:cursor-not-allowed">







              {actionLoading ?
              <RefreshCw className="w-4 h-4 animate-spin" /> :

              <UserPlus className="w-4 h-4" />
              }
              {actionLoading ? t("Attribution...") : t("Associer les films")}
            </button>
            <button
              type="button"
              onClick={handleResetManual}
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium 
                         text-[#64748b] transition-all hover:bg-white/5 hover:text-[#94a3b8]">

              {t("R\xE9initialiser")}
            

            </button>
            <button
              type="button"
              onClick={handleResetAssignments}
              disabled={actionLoading || loading}
              className="rounded-[10px] border border-red-200 bg-red-50 px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-red-600">
              {t("Reset attributions")}
            
            </button>
          </div>

          {/* Stats Badge */}
          <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[#64748b]">
                {t("Total assign\xE9")}
              </span>
              <span className="text-sm font-semibold text-[#00f2ff]">
                {assignedUniqueCount}{t("/")}{totalFilms} {t("films")}
              </span>
            </div>
          </div>

          {/* Status Messages */}
          {loading &&
          <div className="mt-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 
                           flex items-center gap-2 text-xs text-[#64748b]">


              <RefreshCw className="w-3 h-3 animate-spin" />
              {t("Chargement des donn\xE9es...")}
            </div>
          }
          {error &&
          <div className="mt-4 p-3 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/30 
                           text-xs font-medium text-[#ef4444]">


              {error}
            </div>
          }
          {message &&
          <div className="mt-4 p-3 rounded-xl bg-[#22f2a2]/10 border border-[#22f2a2]/30 
                           text-xs font-medium text-[#22f2a2]">


              {message}
            </div>
          }
        </div>
      </section>
    </div>);

}