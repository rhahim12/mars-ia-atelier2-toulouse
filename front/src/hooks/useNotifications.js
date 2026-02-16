import { useEffect, useMemo, useRef, useState } from "react";

const safeDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const sortByDateDesc = (items) =>
  [...items].sort((a, b) => {
    const aDate = safeDate(a?.created_at)?.getTime() ?? 0;
    const bDate = safeDate(b?.created_at)?.getTime() ?? 0;
    return bDate - aDate;
  });

export default function useNotifications({
  userId,
  pollMs = 10000,
  storageKeyPrefix = "marsai:lastSeenNotification",
} = {}) {
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const lastSeenRef = useRef(null);
  const toastIdsRef = useRef(new Set());
  const storageKey = `${storageKeyPrefix}:${userId || "unknown"}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      const parsed = Number(stored);
      if (Number.isFinite(parsed)) lastSeenRef.current = parsed;
    }
  }, [storageKey]);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const addToast = (notif) => {
    if (!notif?.id || toastIdsRef.current.has(notif.id)) return;
    toastIdsRef.current.add(notif.id);
    setToasts((prev) => [
      ...prev,
      {
        id: notif.id,
        title: notif.title,
        content: notif.content,
        type: notif.type || "INFO",
      },
    ]);
    setTimeout(() => dismissToast(notif.id), 6500);
  };

  const refresh = async ({ isPoll } = { isPoll: false }) => {
    if (!userId) return;
    if (!isPoll) setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/notifications?user_id=${encodeURIComponent(userId)}`
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();

      const sorted = sortByDateDesc(payload || []);
      const newestTimestamp = sorted.length
        ? safeDate(sorted[0].created_at)?.getTime()
        : null;

      if (lastSeenRef.current) {
        sorted
          .filter(
            (notif) =>
              (safeDate(notif.created_at)?.getTime() ?? 0) >
              lastSeenRef.current
          )
          .reverse()
          .forEach((notif) => addToast(notif));
      }

      if (newestTimestamp) {
        lastSeenRef.current = newestTimestamp;
        if (typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, String(newestTimestamp));
        }
      }

      setNotifications(sorted);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Erreur lors du chargement");
    } finally {
      if (!isPoll) setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      if (!mounted) return;
      await refresh({ isPoll: false });
    };
    bootstrap();

    const interval = setInterval(() => {
      if (mounted) refresh({ isPoll: true });
    }, pollMs);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [userId, pollMs]);

  const markRead = async (id) => {
    try {
      const response = await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id
            ? { ...notif, read_at: new Date().toISOString() }
            : notif
        )
      );
    } catch (err) {
      setError(err.message || "Erreur lors de la mise a jour");
    }
  };

  const markAllRead = async () => {
    const unread = notifications.filter((notif) => !notif.read_at);
    for (const notif of unread) {
      await markRead(notif.id);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((notif) => !notif.read_at).length,
    [notifications]
  );

  return {
    notifications,
    toasts,
    loading,
    error,
    lastUpdated,
    unreadCount,
    refresh,
    markRead,
    markAllRead,
    dismissToast,
  };
}
