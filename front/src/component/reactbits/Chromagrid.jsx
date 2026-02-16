import React, { useRef, useEffect } from 'react';
import "../reactbits/Chromagrid.css"; // Ajuste le chemin selon où tu l'as mis

const resolveEase = (easeName) => {
  if (easeName === 'linear') return (t) => t;

  const match = /^power([1-4])\.out$/.exec(easeName || '');
  if (match) {
    const power = Number(match[1]);
    return (t) => 1 - (1 - t) ** power;
  }

  return (t) => 1 - (1 - t) ** 3;
};

const ChromaGrid = ({
  items,
  className = '',
  radius = 300,
  columns = 3,
  damping = 0.45,
  fadeOut = 0.6,
  ease = 'power3.out'
}) => {
  const rootRef = useRef(null);
  const fadeRef = useRef(null);
  const setX = useRef(null);
  const setY = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const moveRafRef = useRef(null);
  const fadeRafRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    setX.current = (value) => el.style.setProperty('--x', `${value}px`);
    setY.current = (value) => el.style.setProperty('--y', `${value}px`);

    const { width, height } = el.getBoundingClientRect();
    pos.current = { x: width / 2, y: height / 2 };
    setX.current(pos.current.x);
    setY.current(pos.current.y);

    return () => {
      if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
      if (fadeRafRef.current) cancelAnimationFrame(fadeRafRef.current);
    };
  }, []);

  const moveTo = (x, y) => {
    if (!setX.current || !setY.current) return;

    if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);

    const durationMs = Math.max(damping, 0) * 1000;
    if (durationMs === 0) {
      pos.current.x = x;
      pos.current.y = y;
      setX.current(x);
      setY.current(y);
      return;
    }

    const easeFn = resolveEase(ease);
    const startX = pos.current.x;
    const startY = pos.current.y;
    const deltaX = x - startX;
    const deltaY = y - startY;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = easeFn(progress);
      pos.current.x = startX + deltaX * eased;
      pos.current.y = startY + deltaY * eased;
      setX.current(pos.current.x);
      setY.current(pos.current.y);

      if (progress < 1) {
        moveRafRef.current = requestAnimationFrame(tick);
      } else {
        moveRafRef.current = null;
      }
    };

    moveRafRef.current = requestAnimationFrame(tick);
  };

  const animateFadeTo = (targetOpacity, durationSec) => {
    const el = fadeRef.current;
    if (!el) return;

    if (fadeRafRef.current) cancelAnimationFrame(fadeRafRef.current);

    const durationMs = Math.max(durationSec, 0) * 1000;
    const currentOpacity = Number.parseFloat(window.getComputedStyle(el).opacity);
    const startOpacity = Number.isNaN(currentOpacity) ? 1 : currentOpacity;

    if (durationMs === 0) {
      el.style.opacity = String(targetOpacity);
      return;
    }

    const easeFn = resolveEase('power2.out');
    const deltaOpacity = targetOpacity - startOpacity;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = easeFn(progress);
      el.style.opacity = String(startOpacity + deltaOpacity * eased);

      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(tick);
      } else {
        fadeRafRef.current = null;
      }
    };

    fadeRafRef.current = requestAnimationFrame(tick);
  };

  const handleMove = (e) => {
    if (!rootRef.current) return;
    const r = rootRef.current.getBoundingClientRect();
    moveTo(e.clientX - r.left, e.clientY - r.top);
    animateFadeTo(0, 0.25);
  };

  const handleLeave = () => {
    animateFadeTo(1, fadeOut);
  };

  const handleCardClick = (url) => {
    if (url) {
      // Tu peux remplacer ça par une navigation React Router si c'est une page interne
      window.location.href = url;
    }
  };

  const handleCardMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <div
      ref={rootRef}
      className={`chroma-grid ${className}`}
      style={{
        '--r': `${radius}px`,
        '--cols': columns,
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {items.map((c, i) => (
        <article
          key={i}
          className="chroma-card bg-[#09090b]"
          onMouseMove={handleCardMove}
          onClick={() => handleCardClick(c.url)}
          style={{
            '--card-border': c.borderColor || '#f97316', // Orange par défaut
            '--card-gradient': c.gradient || 'linear-gradient(180deg, rgba(249, 115, 22, 0.1), rgba(0,0,0,0))',
            cursor: c.url ? 'pointer' : 'default'
          }}
        >
          <div className="chroma-img-wrapper">
            <img src={c.image} alt={c.title} loading="lazy" />
          </div>
          <footer className="chroma-info">
            <div>
              <h3 className="name text-white font-bold text-lg">{c.title}</h3>
              <p className="role text-sm text-orange-500 font-mono">{c.subtitle}</p>
            </div>
            {c.handle && <span className="handle text-xs text-slate-500 border border-white/10 px-2 py-1 rounded">{c.handle}</span>}
          </footer>
        </article>
      ))}
      <div className="chroma-overlay" />
      <div ref={fadeRef} className="chroma-fade" />
    </div>
  );
};

export default ChromaGrid;
