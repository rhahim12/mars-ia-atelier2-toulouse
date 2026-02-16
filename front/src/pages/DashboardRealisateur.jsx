import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Film, Play, Globe } from "lucide-react";
import useNotifications from "../hooks/useNotifications";
import NotificationToasts from "../component/NotificationToasts";
import toast from "react-hot-toast";
import { emailUpdateSchema, profileUpdateSchema } from "../validation/schemas.js";
import { t } from "@i18n";

const normalizeStatus = (value) =>
String(value ?? "").
normalize("NFD").
replace(/[\u0300-\u036f]/g, "").
replace(/[_-]+/g, " ").
replace(/\s+/g, " ").
trim().
toLowerCase();

const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const normalizeDateInput = (value) => {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toISOString().slice(0, 10);
};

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

export default function DashboardRealisateur() {
  const [films, setFilms] = useState([]);
  const [profile, setProfile] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [profileStatus, setProfileStatus] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const storedUserId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId =
  new URLSearchParams(window.location.search).get("user_id") || storedUserId;

  const {
    notifications,
    toasts: notificationToasts,
    loading: notificationsLoading,
    error: notificationsError,
    unreadCount,
    markRead,
    markAllRead,
    dismissToast
  } = useNotifications({ userId });

  const fetchFilms = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/films/user/${encodeURIComponent(userId)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setFilms(payload || []);
    } catch (err) {
      const msg = err.message || "Erreur lors du chargement";
      setError(msg);
      toast.error(`Erreur lors du chargement(${msg})`);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    if (!userId) return;
    try {
      const response = await fetch(
        `/api/director-profiles/${encodeURIComponent(userId)}`
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      setProfile(payload || null);
    } catch (err) {
      setProfileStatus(err.message || "Erreur chargement profil");
    }
  };

  const fetchUser = async () => {
    if (!userId) return;
    try {
      const response = await fetch(`/api/users/${encodeURIComponent(userId)}`);
      if (!response.ok) return;
      const payload = await response.json();
      setUserEmail(payload?.email || "");
    } catch {
      setUserEmail("");
    }
  };

  useEffect(() => {
    fetchFilms();
    fetchProfile();
    fetchUser();
  }, [userId]);

    const handleDelete = async (filmId) => {
    if (!filmId) return;
    if (!confirm("Supprimer ce film ?")) return;

    const toastId = toast.loading("Suppression en cours...");

    setError("");
    try {
      const response = await fetch(`/api/films/${filmId}`, {
        method: "DELETE",
        headers: { "x-user-id": userId || "" }
      });
      if (!response.ok) {
        const raw = await response.text();
        let payload = null;
        try {
          payload = raw ? JSON.parse(raw) : null;
        } catch {
          payload = null;
        }
        throw new Error(payload?.message || payload?.error || raw || `HTTP ${response.status}`);
      }

      setFilms((prev) => prev.filter((film) => film.id !== filmId));
      toast.success("Film supprimé ", { id: toastId });
    } catch (err) {
      const msg = err.message || "Erreur lors de la suppression";
      setError(msg);
      toast.error(`Erreur lors de la suppression (${msg})`, { id: toastId });
    }
  };


  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/login");
  };

  const handleProfileChange = (field, value) => {
    setProfile((prev) => ({ ...(prev || {}), [field]: value }));
  };

  const handleProfileSave = async () => {
    if (!userId || !profile) return;
    setProfileSaving(true);
    setProfileStatus("");

    const emailResult = emailUpdateSchema.safeParse({ email: userEmail });
    if (!emailResult.success) {
      setProfileStatus(emailResult.error.issues?.[0]?.message || "Email invalide");
      setProfileSaving(false);
      return;
    }

    const profileResult = profileUpdateSchema.safeParse({
      first_name: profile.first_name,
      last_name: profile.last_name,
      phone: profile.phone,
      country: profile.country,
      school: profile.school,
      social_links: profile.social_links,
      birth_date: normalizeDateInput(profile.birth_date),
      bio: profile.bio
    });

    if (!profileResult.success) {
      setProfileStatus(profileResult.error.issues?.[0]?.message || "Profil invalide");
      setProfileSaving(false);
      return;
    }

    const toastId = toast.loading("Mise à jour du profil...");
    const safeEmail = emailResult.data.email;
    const safeProfile = profileResult.data;

    try {
      if (safeEmail) {
        const emailResponse = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId
          },
          body: JSON.stringify({ email: safeEmail })
        });
        if (!emailResponse.ok) {
          const raw = await emailResponse.text();
          throw new Error(raw || `HTTP ${emailResponse.status}`);
        }
      }

      const formData = new FormData();
      const appendIfPresent = (key, value) => {
        if (value === undefined || value === null || value === "") return;
        formData.append(key, value);
      };
      appendIfPresent("first_name", safeProfile.first_name);
      appendIfPresent("last_name", safeProfile.last_name);
      appendIfPresent("phone", safeProfile.phone);
      appendIfPresent("country", safeProfile.country);
      appendIfPresent("school", safeProfile.school);
      appendIfPresent("social_links", safeProfile.social_links);
      appendIfPresent("birth_date", safeProfile.birth_date);
      appendIfPresent("bio", safeProfile.bio);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const response = await fetch(
        `/api/director-profiles/${encodeURIComponent(userId)}`,
        {
          method: "PATCH",
          headers: {
            "x-user-id": userId
          },
          body: formData
        }
      );
      if (!response.ok) {
        const raw = await response.text();
        throw new Error(raw || `HTTP ${response.status}`);
      }
      const payload = await response.json();
      setProfile(payload || profile);
      setProfileStatus("Profil mis a jour.");
      toast.success("Profil mis à jour ", { id: toastId });
      setAvatarFile(null);
    } catch (err) {
      const msg = err.message || "Erreur mise a jour";
      setProfileStatus(msg);
      toast.error(`Erreur mise a jour (${msg})`, { id: toastId });
    } finally {
      setProfileSaving(false);
    }
  };

  const latestUpdate = useMemo(() => {
    if (!films.length) return null;
    return films.reduce((latest, film) => {
      const value = film.updated_at || film.created_at;
      if (!value) return latest;
      if (!latest) return value;
      return new Date(value) > new Date(latest) ? value : latest;
    }, null);
  }, [films]);

  return (
    <>
      <div className="min-h-screen bg-white text-[#1E1E1E] ">
      <section className="flex w-full items-center justify-center border-b border-[#D8D8D8] bg-white px-6 py-4 max-[475px]:w-100%">
        <div className="flex w-full max-w-[1160px] items-center justify-between">
          <div className="text-sm font-bold uppercase tracking-[0.21em] text-[#94A3B8] max-[475px]:text-xs -ml-5">
            {t("espace realisateur / tableau de bord")}
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-lg font-extrabold uppercase tracking-[-0.04em] text-black max-[475px]:text-sm">
                {profile?.first_name || profile?.last_name ?
                  `${profile?.first_name ?? ""} ${profile?.last_name ?? ""}`.trim() : t("REALISATEUR")
                  }
              </div>
              <div className="text-xs font-bold uppercase text-[#FF5845]">
                {t("realisateur")}
              </div>
            </div>
            <div className="h-10 w-10 overflow-hidden rounded-lg bg-[#E2E8F0]">
              {profile?.avatar_url ?
                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> :
                null}
            </div>
            <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-slate-300 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500 hover:border-slate-400 hover:text-slate-600 max-[475px]:w-30">
              {t("Deconnexion")}
            
              </button>
          </div>
        </div>
      </section>

      <section className="flex w-full justify-center bg-[#EFF0F4] px-6 py-12 max-[475px]:w-100%">
        <div className="flex w-full max-w-[1160px] flex-col gap-10">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-[24px] border border-[#D5DAE1] bg-white px-8 py-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                   <Film />
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Films")}
                </div>
              </div>
              <div className="mt-10">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Total soumissions")}
                </div>
                <div className="mt-3 text-3xl font-extrabold text-[#1E1E1E]">
                  {films.length}
                </div>
              </div>
            </div>

            <button
                type="button"
                onClick={() =>
                navigate(`/FilmForm?user_id=${encodeURIComponent(userId || "")}`)
                }
                className="rounded-[24px] bg-[#246BAD] px-8 py-8 text-left text-white shadow-[0_4px_10px_rgba(0,0,0,0.05)]">

              <div className="flex items-center justify-between">
                  <Play />          
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#CCCCCC]">
                  {t("Action")}
                </div>
              </div>
              <div className="mt-10">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CCCCCC]">
                  {t("Nouveau projet")}
                </div>
                <div className="mt-3 text-3xl font-extrabold uppercase text-white">
                  {t("Soumettre un film")}
                </div>
              </div>
            </button>

            <div className="rounded-[24px] border border-[#D5DAE1] bg-white px-8 py-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                  <Globe />
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Statut")}
                </div>
              </div>
              <div className="mt-10">
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Derniere mise a jour")}
                </div>
                <div className="mt-3 text-3xl font-extrabold uppercase text-[#1E1E1E]">
                  {formatDate(latestUpdate)}
                </div>
              </div>
            </div>
          </div>

          <section className="rounded-[24px] border border-[#D5DAE1] bg-white px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Notifications")}
                </div>
                <h2 className="mt-2 text-2xl font-extrabold uppercase text-[#282828]">
                  {t("Alertes & suivis")}
                </h2>
                <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#64748B]">
                  {unreadCount} {t("non lues")}
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={markAllRead}
                    className="rounded-full border border-[#1E1E1E] px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-white">
                  {t("Tout marquer lu")}
                
                  </button>
                <Link
                    to={`/director/notifications?user_id=${encodeURIComponent(
                      userId || ""
                    )}`}
                    className="rounded-full bg-[#246BAD] px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white">
                  {t("Voir toutes")}
                
                  </Link>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {notificationsLoading ?
                <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#64748B]">
                  {t("Chargement des notifications...")}
                </div> :
                null}

              {notificationsError ?
                <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-sm text-red-700">
                  {notificationsError}
                </div> :
                null}

              {!notificationsLoading &&
                !notificationsError &&
                notifications.length === 0 ?
                <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#64748B]">
                  {t("Aucune notification pour le moment.")}
                </div> :
                null}

              {notifications.slice(0, 3).map((notif) => {
                  const meta = TYPE_META[notif.type] || TYPE_META.INFO;
                  const isRead = Boolean(notif.read_at);
                  return (
                    <div
                      key={notif.id}
                      className={`flex flex-col gap-4 rounded-2xl border ${meta.border} bg-white px-5 py-5 shadow-[0_6px_16px_rgba(0,0,0,0.06)]`}>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                            className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] ${meta.badge}`}>

                          {meta.label}
                        </span>
                        <span
                            className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${
                            isRead ? "text-[#94A3B8]" : "text-[#1E1E1E]"}`
                            }>

                          {isRead ? t("Lu") : t("Nouveau")}
                        </span>
                      </div>
                      <span className="text-xs text-[#64748B]">
                        {formatDateTime(notif.created_at)}
                      </span>
                    </div>
                    <div>
                      <div className="text-base font-semibold text-[#1E1E1E]">
                        {notif.title}
                      </div>
                      <p className="mt-2 text-sm text-[#4B5563]">
                        {notif.content}
                      </p>
                    </div>
                    {!isRead ?
                      <div>
                        <button
                          type="button"
                          onClick={() => markRead(notif.id)}
                          className="rounded-full border border-[#1E1E1E] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-white">
                          {t("Marquer comme lu")}
                        
                        </button>
                      </div> :
                      null}
                  </div>);

                })}
            </div>
          </section>

          <section className="rounded-[24px] border border-[#D5DAE1] bg-white px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-[#282828]">
                {t("Mes projets en competition")}
              </h2>
              <div className="rounded-[16px] bg-[#F2F2F2] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Les projets valides ne peuvent plus etre modifies.")}
              </div>
            </div>

            {loading ?
              <div className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#94A3B8]">
                {t("Chargement...")}
              </div> :
              null}

            {error ?
              <div className="mt-6 rounded-2xl border border-[#FECACA] bg-[#FEE2E2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#B91C1C]">
                {error}
              </div> :
              null}

            <div className="mt-8 space-y-6">
              {!films.length && !loading ?
                <div className="rounded-2xl border border-dashed border-[#D5DAE1] px-5 py-6 text-sm text-[#94A3B8]">
                  {t("Aucun film soumis pour le moment.")}
                </div> :
                null}

              {films.map((film) => {
                  const status = normalizeStatus(film.selection_status);
                  const isSelected = SELECTED_STATUSES.has(status);
                  const isRefused = REFUSED_STATUSES.has(status);
                  const badgeTone = isSelected ?
                  "bg-[#EBFDF5] text-[#069668] border-[#D3F9E8]" :
                  isRefused ?
                  "bg-[#FFF1F2] text-[#E11D47] border-[#FFC8CE]" :
                  "bg-[#FFFBEB] text-[#D97707] border-[#FEF3C7]";
                  const badgeLabel = isSelected ?
                  "valide" :
                  isRefused ?
                  "rejete" :
                  "en attente";

                  const tools = String(film.ai_tool_name || "").
                  split(",").
                  map((tool) => tool.trim()).
                  filter(Boolean);

                  return (
                    <div
                      key={film.id}
                      className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-white px-6 py-5 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">

                    <div className="flex flex-wrap items-center gap-8">
                      <div className="h-[150px] w-[253px] overflow-hidden rounded-[20px] bg-[#E2E8F0]">
                        {film.poster_url ?
                          <img
                            src={film.poster_url}
                            alt=""
                            className="h-full w-full object-cover" /> :

                          null}
                      </div>
                      <div className="space-y-3">
                        <div className="text-2xl font-extrabold uppercase text-black">
                          {film.title || t("Film sans titre")}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {tools.length ?
                            tools.map((tool) =>
                            <span
                              key={tool}
                              className="rounded-full bg-[#F2F2F2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#64748B]">

                                {tool}
                              </span>
                            ) :

                            <span className="rounded-full bg-[#F2F2F2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#64748B]">
                              {t("sans outils")}
                            </span>
                            }
                        </div>
                        <div className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#64748B]">
                          {t("Soumis le")} {formatDate(film.created_at)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                          className={`rounded-full border px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] ${badgeTone}`}>

                        {badgeLabel}
                      </span>
                      <div className="flex flex-col gap-2">
                        <Link
                            to={`/FilmForm?film_id=${film.id}&user_id=${encodeURIComponent(
                              userId || ""
                            )}`}
                            className="rounded-full border border-[#246BAD] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#246BAD]">
                          {t("Modifier")}
                        
                          </Link>
                        <button
                            type="button"
                            onClick={() => handleDelete(film.id)}
                            className="rounded-full border border-[#FECACA] bg-[#FEE2E2] px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#B91C1C]">
                          {t("Supprimer")}
                        
                          </button>
                      </div>
                    </div>
                  </div>);

                })}
            </div>
          </section>

          <section className="rounded-[24px] border border-[#D5DAE1] bg-white px-10 py-10 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div className="h-16 w-16 overflow-hidden rounded-2xl bg-[#E2E8F0]">
                  {profile?.avatar_url ?
                    <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> :
                    null}
                </div>
                <div>
                  <div className="text-3xl font-extrabold uppercase text-[#282828]">
                    {t("Mon profil realisateur")}
                  </div>
                  <label className="mt-2 inline-flex cursor-pointer rounded-[16px] bg-[#F2F2F2] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#64748B]">
                    {t("Modifier ma photo de profil")}
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;
                          setAvatarFile(file);
                        }} />

                  </label>
                </div>
              </div>
              <button
                  type="button"
                  onClick={handleProfileSave}
                  disabled={profileSaving || !profile}
                  className="rounded-[16px] bg-[#246BAD] px-6 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_2px_4px_rgba(0,0,0,0.25)]">

                {profileSaving ? t("Mise a jour...") : t("Mettre a jour")}
              </button>
            </div>

            {profileStatus ?
              <div className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                {profileStatus}
              </div> :
              null}

            <div className="mt-8 space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                    {t("Nom*")}
                  </label>
                  <input
                      type="text"
                      value={profile?.last_name ?? ""}
                      onChange={(event) => handleProfileChange("last_name", event.target.value)}
                      className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

                </div>
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                    {t("Prenom*")}
                  </label>
                  <input
                      type="text"
                      value={profile?.first_name ?? ""}
                      onChange={(event) => handleProfileChange("first_name", event.target.value)}
                      className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                    {t("Email*")}
                  </label>
                  <input
                      type="email"
                      value={userEmail}
                      onChange={(event) => setUserEmail(event.target.value)}
                      className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

                </div>
              </div>
                  <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                    N° Téléphone*
                  </label>
                  <input
                    type="tel"
                    value={profile?.phone ?? ""}
                    onChange={(event) => handleProfileChange("phone", event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Date de naissance*")}
                </label>
                <input
                    type="date"
                    value={
                    profile?.birth_date ?
                    new Date(profile.birth_date).toISOString().slice(0, 10) :
                    ""
                    }
                    onChange={(event) => handleProfileChange("birth_date", event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Pays*")}
                </label>
                <input
                    type="text"
                    value={profile?.country ?? ""}
                    onChange={(event) => handleProfileChange("country", event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Ecole / formation*")}
                </label>
                <input
                    type="text"
                    value={profile?.school ?? ""}
                    onChange={(event) => handleProfileChange("school", event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

              </div>

              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Ma biographie*")}
                </label>
                <textarea
                    rows={4}
                    value={profile?.bio ?? ""}
                    onChange={(event) => handleProfileChange("bio", event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3 text-sm font-semibold text-[#282828] focus:outline-none" />

              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
    <NotificationToasts toasts={notificationToasts} onDismiss={dismissToast} />
    </>);

}
