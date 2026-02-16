import React, { useState } from "react";
import { Mail, LockKeyhole } from "lucide-react";
import { t } from "i18next";
import { useNavigate } from "react-router";
import { z } from "zod";
import GoogleAuthButton from "./component/auth/GoogleAuthButton.jsx";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const completeAuth = (data) => {
    if (data?.id) {
      localStorage.setItem("marsai_user_id", String(data.id));
    }

    const role = typeof data?.role === "string" ? data.role.toLowerCase() : "";
    if (role) {
      localStorage.setItem("marsai_user_role", role);
    } else {
      localStorage.removeItem("marsai_user_role");
    }

    if (role === "admin") {
      navigate("/admin/dashboard");
    } else if (role === "director") {
      navigate("/director");
    } else if (role === "comite" || role === "jury") {
      navigate("/comite");
    } else {
      navigate("/");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");
    setLoading(true);

    const form = new FormData(event.target);
    const payload = {
      email: String(form.get("email") || "").trim(),
      password: String(form.get("password") || "").trim()
    };

    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) {
      setStatus(parsed.error.issues[0]?.message || "Merci de renseigner email et mot de passe.");
      setLoading(false);
      return;
    }

    try {
      const safePayload = parsed.data;
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(safePayload)
      });

      const rawText = await response.text();
      let parsedBody = null;
      if (rawText) {
        try {
          parsedBody = JSON.parse(rawText);
        } catch {
             // ignore
        }
      }

      if (!response.ok) {
        const message =
        parsedBody?.error ||
        parsedBody?.message ||
        rawText ||
        `HTTP ${response.status}`;
        throw new Error(message);
      }

      const data = parsedBody || {};
      completeAuth(data);

    } catch (err) {
      setStatus(err.message || "Erreur lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative z-10">
      <div className="w-full max-w-[520px] flex-col gap-6 rounded-[24px] border border-white/10 bg-black/60 backdrop-blur-xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-red-500">
            {t("espace membre")}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-[0.06em] text-white">
            {t("Connexion")}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
              {t("Adresse e-mail")}
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <Mail className="text-slate-400"/>
              <input
                type="email"
                name="email"
                placeholder={t("email@exemple.com")}
                required
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
              {t("Mot de passe")}
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <LockKeyhole className="text-slate-400"/>
              <input
                type="password"
                name="password"
                placeholder={t("********")}
                required
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 flex w-full items-center justify-center rounded-2xl bg-orange-600 px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white hover:bg-orange-700 transition-colors shadow-[0_0_20px_rgba(234,88,12,0.3)]"
          >
            {loading ? t("Connexion...") : t("Se connecter")}
          </button>

          <div className="relative py-2">
            <div className="h-px w-full bg-white/10" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              {t("ou")}
            </span>
          </div>

          <GoogleAuthButton
            onAuthSuccess={(data) => {
              setStatus("");
              completeAuth(data);
            }}
            onAuthError={(message) => setStatus(message || t("Erreur lors de la connexion Google."))}
          />

          {status ? (
            <div className="rounded-2xl bg-red-500/20 px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-red-400 border border-red-500/30">
              {status}
            </div>
          ) : null}
        </form>
      </div>
    </div>
   );
}
