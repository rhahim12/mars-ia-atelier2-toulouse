import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "./AdminLayout";
import StatsCard from "./StatsCard";
import QuickActions from "./QuickActions";
import SelectionPeriodAdmin from "./SelectionPeriodAdmin";
import GridScan from "./components/GridScan";
import BlurText from "../reactbits/BlurText";
import { Film, MessageSquare, Star, Shield, Zap } from "lucide-react";
import { t } from "@i18n";

const MODERATION_LABELS = {
  films: "Films",
  comments: "Commentaires",
  ratings: "Notes",
};

const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const TopList = ({ title, items, emptyLabel = "Aucune donnee" }) => (
  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
    <h4 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white/90">{title}</h4>
    <div className="mt-3 space-y-2">
      {Array.isArray(items) && items.length ? (
        items.slice(0, 8).map((item) => (
          <div
            key={`${title}-${item.label}`}
            className="flex items-center justify-between rounded-lg border border-white/5 bg-black/20 px-3 py-2 text-xs"
          >
            <span className="max-w-[70%] truncate text-slate-300">{item.label}</span>
            <span className="font-bold text-cyan-300">{item.count}</span>
          </div>
        ))
      ) : (
        <div className="rounded-lg border border-dashed border-white/10 px-3 py-2 text-xs text-slate-500">
          {emptyLabel}
        </div>
      )}
    </div>
  </div>
);

const renderModerationPrimary = (tab, row) => {
  if (tab === "films") return row.title || `Film #${row.id}`;
  if (tab === "comments") return row.content || "(commentaire vide)";
  return `Note ${row.score ?? "-"} / 10`;
};

const renderModerationSecondary = (tab, row) => {
  if (tab === "films") {
    const status = row.selection_status || "N/A";
    return `Statut: ${status}`;
  }
  if (tab === "comments") {
    return `Film: ${row?.film?.title || "N/A"} | Jury: ${row.jury_user_id || "N/A"}`;
  }
  return `Film: ${row?.film?.title || "N/A"} | Membre comite: ${row.comite_member_id || "N/A"}`;
};

const payloadPreview = (payload) => {
  if (!payload || typeof payload !== "object") return [];
  return Object.entries(payload)
    .filter(([key]) => key !== "collaborators")
    .slice(0, 4)
    .map(([key, value]) => {
      if (Array.isArray(value)) return `${key}: ${value.join(", ")}`;
      if (typeof value === "object" && value !== null) return `${key}: [objet]`;
      return `${key}: ${String(value)}`;
    });
};

export default function Dashboard() {
  const adminUserId =
    typeof window !== "undefined" ? String(localStorage.getItem("marsai_user_id") || "") : "";

  const authHeaders = useMemo(
    () => (adminUserId ? { "x-user-id": adminUserId } : {}),
    [adminUserId]
  );

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");

  const [activeModerationTab, setActiveModerationTab] = useState("films");
  const [moderation, setModeration] = useState({ films: [], comments: [], ratings: [] });
  const [moderationLoading, setModerationLoading] = useState(false);
  const [moderationError, setModerationError] = useState("");
  const [moderationActionKey, setModerationActionKey] = useState("");

  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState("");
  const [requestActionId, setRequestActionId] = useState(null);
  const [rejectReasons, setRejectReasons] = useState({});

  const fetchJson = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...authHeaders,
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      let message = `HTTP ${response.status}`;
      try {
        const errorPayload = await response.json();
        message = errorPayload?.message || errorPayload?.error || message;
      } catch {
        // no-op
      }
      throw new Error(message);
    }

    if (response.status === 204) return null;
    return response.json();
  };

  const loadStats = async () => {
    if (!adminUserId) return;
    setStatsLoading(true);
    setStatsError("");
    try {
      const payload = await fetchJson("/api/admin/stats");
      setStats(payload || null);
    } catch (error) {
      setStatsError(error.message || "Impossible de charger les statistiques.");
    } finally {
      setStatsLoading(false);
    }
  };

  const loadModeration = async () => {
    if (!adminUserId) return;
    setModerationLoading(true);
    setModerationError("");
    try {
      const [films, comments, ratings] = await Promise.all([
        fetchJson("/api/admin/moderation/films?include_deleted=true&limit=120"),
        fetchJson("/api/admin/moderation/comments?include_deleted=true&limit=120"),
        fetchJson("/api/admin/moderation/ratings?include_deleted=true&limit=120"),
      ]);
      setModeration({
        films: Array.isArray(films) ? films : [],
        comments: Array.isArray(comments) ? comments : [],
        ratings: Array.isArray(ratings) ? ratings : [],
      });
    } catch (error) {
      setModerationError(error.message || "Impossible de charger les donnees de moderation.");
    } finally {
      setModerationLoading(false);
    }
  };

  const loadRequests = async () => {
    if (!adminUserId) return;
    setRequestsLoading(true);
    setRequestsError("");
    try {
      const payload = await fetchJson("/api/admin/modification-requests?status=PENDING&limit=100");
      setRequests(Array.isArray(payload) ? payload : []);
    } catch (error) {
      setRequestsError(error.message || "Impossible de charger les demandes de modification.");
    } finally {
      setRequestsLoading(false);
    }
  };

  const loadAll = async () => {
    await Promise.all([loadStats(), loadModeration(), loadRequests()]);
  };

  useEffect(() => {
    if (!adminUserId) return;
    loadAll();
  }, [adminUserId]);

  const onModerationAction = async (tab, id, action) => {
    const key = `${tab}:${id}:${action}`;
    setModerationActionKey(key);
    try {
      const base = `/api/admin/moderation/${tab}/${id}`;
      if (action === "delete") {
        await fetchJson(base, { method: "DELETE" });
      } else {
        await fetchJson(`${base}/restore`, { method: "POST" });
      }
      await Promise.all([loadModeration(), loadStats()]);
    } catch (error) {
      setModerationError(error.message || "Action de moderation impossible.");
    } finally {
      setModerationActionKey("");
    }
  };

  const onReviewRequest = async (request, decision) => {
    if (!request?.id) return;
    const reason = String(rejectReasons[request.id] || "").trim();
    if (decision === "REJECT" && !reason) {
      setRequestsError("Un motif de refus est obligatoire.");
      return;
    }

    setRequestActionId(request.id);
    setRequestsError("");
    try {
      await fetchJson(`/api/admin/modification-requests/${request.id}/review`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          decision,
          reason: decision === "REJECT" ? reason : undefined,
        }),
      });
      setRejectReasons((prev) => ({ ...prev, [request.id]: "" }));
      await Promise.all([loadRequests(), loadStats()]);
    } catch (error) {
      setRequestsError(error.message || "Impossible de traiter la demande.");
    } finally {
      setRequestActionId(null);
    }
  };

  const totals = stats?.totals || {};
  const activeRows = moderation[activeModerationTab] || [];

  return (
    <AdminLayout>
      <div className="font-system min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30">
        <div className="px-6 pt-8 pb-10 lg:px-8 max-w-[1600px] mx-auto">
          <div className="flex flex-col gap-2 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/20 shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                <Zap className="w-6 h-6 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-white uppercase tracking-widest leading-none">
                <BlurText text={t("VUE D'ENSEMBLE")} delay={50} animateBy="letters" />
              </h1>
            </div>
            <p className="text-slate-500 font-mono text-sm pl-[3.25rem]">
              {t(":: ADMIN_CONSOLE // v2.4.0 // MARS_PROTOCOL")}
            </p>
          </div>

          <div className="relative w-full h-[220px] lg:h-[260px] mb-8 rounded-2xl overflow-hidden border border-white/10 bg-[#0a0a0a] shadow-2xl">
            <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-black/50 backdrop-blur border border-white/10 rounded-full text-xs font-mono text-cyan-400">
              ● FLUX DE DONNEES EN TEMPS REEL
            </div>
            <GridScan
              sensitivity={0.4}
              lineThickness={1}
              linesColor="#1a1a2e"
              gridScale={0.08}
              scanColor="#00f2ff"
              scanOpacity={0.3}
              bloomIntensity={0.8}
              noiseIntensity={0.02}
              scanOnClick={true}
              className="absolute inset-0"
            />
          </div>

          {statsError ? (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {statsError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsLoading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-40 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
              ))
            ) : (
              <>
                <StatsCard
                  icon={Film}
                  label="Films actifs"
                  value={safeNumber(totals.films)}
                  color="cyan"
                />
                <StatsCard
                  icon={MessageSquare}
                  label="Commentaires actifs"
                  value={safeNumber(totals.comments)}
                  color="orange"
                />
                <StatsCard
                  icon={Star}
                  label="Notes actives"
                  value={safeNumber(totals.ratings)}
                  color="green"
                />
                <StatsCard
                  icon={Shield}
                  label="Demandes en attente"
                  value={requests.length}
                  color="purple"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            <div className="lg:col-span-4 space-y-6">
              <QuickActions />
              <SelectionPeriodAdmin />
            </div>
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-white/10 bg-[#09090b]/80 p-6 space-y-4">
                <h3 className="text-lg font-bold uppercase tracking-wider text-white">
                  Statistiques administrateur
                </h3>
                <p className="text-xs text-slate-400">
                  Provenance des films, outils IA, musiques utilisees et activite reseaux sociaux.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TopList title="Provenance des films" items={stats?.filmsByCountry || []} />
                  <TopList title="Outils IA les plus utilises" items={stats?.mostUsedAiTools || []} />
                  <TopList
                    title="Musiques / credits les plus utilises"
                    items={stats?.mostUsedMusicCredits || []}
                  />
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <h4 className="text-sm font-extrabold uppercase tracking-[0.14em] text-white/90">
                      Partages reseaux sociaux
                    </h4>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="rounded-lg border border-white/5 bg-black/20 px-3 py-2">
                        <div className="text-xl font-black text-cyan-300">
                          {safeNumber(stats?.socialShares?.profilesWithSocialLinks)}
                        </div>
                        <div className="text-[11px] uppercase tracking-[0.12em] text-slate-400">
                          Profils avec liens
                        </div>
                      </div>
                      <div className="rounded-lg border border-white/5 bg-black/20 px-3 py-2">
                        <div className="text-xl font-black text-cyan-300">
                          {safeNumber(stats?.socialShares?.detectedMentions)}
                        </div>
                        <div className="text-[11px] uppercase tracking-[0.12em] text-slate-400">
                          Mentions detectees
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2">
                      {(stats?.socialShares?.byPlatform || []).slice(0, 6).map((item) => (
                        <div
                          key={`social-${item.label}`}
                          className="flex items-center justify-between rounded-lg border border-white/5 bg-black/20 px-3 py-2 text-xs"
                        >
                          <span className="text-slate-300">{item.label}</span>
                          <span className="font-bold text-cyan-300">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#09090b]/80 p-6 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold uppercase tracking-wider text-white">
                  Moderation globale
                </h3>
                <p className="text-xs text-slate-400">
                  Suppression et restauration sur tous les films, commentaires et notes.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-white/10 bg-black/30 p-1">
                {Object.keys(MODERATION_LABELS).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveModerationTab(tab)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                      activeModerationTab === tab
                        ? "bg-cyan-500/20 text-cyan-200"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {MODERATION_LABELS[tab]}
                  </button>
                ))}
              </div>
            </div>

            {moderationError ? (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {moderationError}
              </div>
            ) : null}

            <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
              <table className="min-w-full text-sm">
                <thead className="bg-black/40 text-slate-300">
                  <tr>
                    <th className="px-4 py-3 text-left uppercase tracking-[0.12em] text-xs">Contenu</th>
                    <th className="px-4 py-3 text-left uppercase tracking-[0.12em] text-xs">Details</th>
                    <th className="px-4 py-3 text-left uppercase tracking-[0.12em] text-xs">Etat</th>
                    <th className="px-4 py-3 text-right uppercase tracking-[0.12em] text-xs">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {moderationLoading ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                        Chargement...
                      </td>
                    </tr>
                  ) : null}
                  {!moderationLoading && !activeRows.length ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                        Aucune donnee.
                      </td>
                    </tr>
                  ) : null}
                  {!moderationLoading &&
                    activeRows.map((row) => {
                      const isDeleted = Boolean(row.deleted_at);
                      const action = isDeleted ? "restore" : "delete";
                      const key = `${activeModerationTab}:${row.id}:${action}`;
                      const processing = moderationActionKey === key;

                      return (
                        <tr key={`${activeModerationTab}-${row.id}`} className="border-t border-white/5">
                          <td className="px-4 py-3 text-slate-200">
                            <span className="line-clamp-2 break-all">
                              {renderModerationPrimary(activeModerationTab, row)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-400">
                            <span className="line-clamp-2">{renderModerationSecondary(activeModerationTab, row)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ${
                                isDeleted
                                  ? "bg-orange-500/20 text-orange-200"
                                  : "bg-green-500/20 text-green-200"
                              }`}
                            >
                              {isDeleted ? "Supprime" : "Actif"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              disabled={processing}
                              onClick={() => onModerationAction(activeModerationTab, row.id, action)}
                              className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                                isDeleted
                                  ? "bg-green-500/20 text-green-200 hover:bg-green-500/30"
                                  : "bg-red-500/20 text-red-200 hover:bg-red-500/30"
                              } disabled:opacity-50`}
                            >
                              {processing ? "..." : isDeleted ? "Annuler suppression" : "Supprimer"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#09090b]/80 p-6">
            <h3 className="text-lg font-bold uppercase tracking-wider text-white">
              Demandes de modification realisateurs
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Validation ou refus des demandes avec suivi automatique.
            </p>

            {requestsError ? (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {requestsError}
              </div>
            ) : null}

            <div className="mt-4 space-y-4">
              {requestsLoading ? (
                <div className="rounded-xl border border-white/10 px-4 py-4 text-sm text-slate-400">
                  Chargement des demandes...
                </div>
              ) : null}
              {!requestsLoading && !requests.length ? (
                <div className="rounded-xl border border-dashed border-white/10 px-4 py-4 text-sm text-slate-500">
                  Aucune demande en attente.
                </div>
              ) : null}

              {!requestsLoading &&
                requests.map((request) => {
                  const processing = requestActionId === request.id;
                  const previewLines = payloadPreview(request.requested_payload);
                  return (
                    <div
                      key={`request-${request.id}`}
                      className="rounded-xl border border-white/10 bg-black/20 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-white">
                            Film: {request?.film?.title || `#${request.entity_id}`}
                          </div>
                          <div className="text-xs text-slate-400">
                            Demande #{request.id} - Auteur:{" "}
                            {request?.requester?.email || `user:${request.requester_user_id}`}
                          </div>
                        </div>
                        <span className="rounded-full bg-yellow-500/20 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-yellow-200">
                          PENDING
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                        {previewLines.length ? (
                          previewLines.map((line) => (
                            <div
                              key={`${request.id}-${line}`}
                              className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs text-slate-300"
                            >
                              {line}
                            </div>
                          ))
                        ) : (
                          <div className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs text-slate-400">
                            Aucun champ modifie detecte.
                          </div>
                        )}
                      </div>

                      <div className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-2">
                        <input
                          type="text"
                          placeholder="Motif de refus (obligatoire en cas de refus)"
                          value={rejectReasons[request.id] || ""}
                          onChange={(event) =>
                            setRejectReasons((prev) => ({
                              ...prev,
                              [request.id]: event.target.value,
                            }))
                          }
                          className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => onReviewRequest(request, "APPROVE")}
                          className="rounded-lg bg-green-500/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-green-200 hover:bg-green-500/30 disabled:opacity-50"
                        >
                          {processing ? "..." : "Valider"}
                        </button>
                        <button
                          type="button"
                          disabled={processing}
                          onClick={() => onReviewRequest(request, "REJECT")}
                          className="rounded-lg bg-red-500/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-red-200 hover:bg-red-500/30 disabled:opacity-50"
                        >
                          {processing ? "..." : "Refuser"}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
