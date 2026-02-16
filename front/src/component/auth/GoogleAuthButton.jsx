import { useEffect, useRef, useState } from "react";
import { t } from "i18next";

const GOOGLE_GSI_SRC = "https://accounts.google.com/gsi/client";
let googleScriptPromise = null;

const loadGoogleScript = () => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("window unavailable"));
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GOOGLE_GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Google script load failed")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = GOOGLE_GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google script load failed"));
    document.head.appendChild(script);
  });

  return googleScriptPromise;
};

export default function GoogleAuthButton({ onAuthSuccess, onAuthError }) {
  const containerRef = useRef(null);
  const successRef = useRef(onAuthSuccess);
  const errorRef = useRef(onAuthError);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    successRef.current = onAuthSuccess;
  }, [onAuthSuccess]);

  useEffect(() => {
    errorRef.current = onAuthError;
  }, [onAuthError]);

  useEffect(() => {
    const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
    if (!clientId) {
      errorRef.current?.(t("Google Auth non configuré (VITE_GOOGLE_CLIENT_ID manquant)."));
      return undefined;
    }
    if (!/^[0-9]+-[a-z0-9-]+\.apps\.googleusercontent\.com$/i.test(clientId)) {
      errorRef.current?.(t("Client ID Google invalide. Vérifiez VITE_GOOGLE_CLIENT_ID."));
      return undefined;
    }

    let active = true;
    const init = async () => {
      try {
        await loadGoogleScript();
        if (!active || !containerRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            const credential = String(response?.credential || "").trim();
            if (!credential) {
              errorRef.current?.(t("Token Google invalide."));
              return;
            }

            setLoading(true);
            try {
              const apiResponse = await fetch("/api/auth/google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential }),
              });
              const payload = await apiResponse.json().catch(() => null);
              if (!apiResponse.ok) {
                throw new Error(payload?.message || payload?.error || `HTTP ${apiResponse.status}`);
              }
              successRef.current?.(payload || {});
            } catch (error) {
              errorRef.current?.(error?.message || t("Connexion Google impossible."));
            } finally {
              setLoading(false);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          context: "signin",
        });

        containerRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          width: 360,
        });
      } catch (error) {
        errorRef.current?.(error?.message || t("Impossible de charger Google Auth."));
      }
    };

    init();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="flex justify-center" />
      {loading ? (
        <p className="text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
          {t("Connexion Google...")}
        </p>
      ) : null}
    </div>
  );
}
