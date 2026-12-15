import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

interface OpticalParticle {
  x: number;
  y: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface ShutterRipple {
  x: number;
  y: number;
  startTime: number;
}

export interface HeroOpticalStageRefs {
  stageRef: RefObject<HTMLDivElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  coreRef: RefObject<HTMLDivElement>;
  reticleRef: RefObject<HTMLDivElement>;
  reticleLabelRef: RefObject<HTMLSpanElement>;
  mastheadRef: RefObject<HTMLDivElement>;
  portraitRef: RefObject<HTMLDivElement>;
}

const IDLE_SLEEP_MS = 2200;
const PARTICLE_COUNT = 32;
const INFLUENCE_RADIUS = 160;
const CONNECT_RADIUS = 95;
const RIPPLE_PRIMARY_MS = 520;
const RIPPLE_SECONDARY_DELAY_MS = 70;
const RIPPLE_SECONDARY_MS = 450;
const RIPPLE_TOTAL_MS = RIPPLE_SECONDARY_DELAY_MS + RIPPLE_SECONDARY_MS + 30;

function isFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: fine)').matches;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function seedParticles(w: number, h: number): OpticalParticle[] {
  const list: OpticalParticle[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Deterministic golden-ratio distribution avoids ugly clumps and SSR mismatch
    const gx = ((i * 0.61803398875) % 1) * w;
    const gy = (((i + 0.5) / PARTICLE_COUNT) * 0.86 + 0.07) * h;
    list.push({
      x: gx,
      y: gy,
      bx: gx,
      by: gy,
      vx: 0,
      vy: 0,
      r: 0.75 + ((i * 17) % 11) * 0.1,
      alpha: 0.14 + ((i * 13) % 10) * 0.026,
      phase: i * 0.9,
    });
  }
  return list;
}

/**
 * Unified 60fps Monochrome Optical Stage engine (Wave 12 VHC-W12-01..05).
 * Drives inertial reticle, contextual morphing, masthead silver sheen,
 * monochrome optical dust canvas, and dual-ring shutter ripples via single rAF.
 * Auto-sleeps (cancels rAF) when offscreen, hidden, or idle > 2200ms (zero idle CPU).
 */
export function useHeroOpticalStage(
  refs: HeroOpticalStageRefs,
  reducedMotion: boolean,
): void {
  useEffect(() => {
    const stageEl = refs.stageRef.current;
    const canvasEl = refs.canvasRef.current;
    const coreEl = refs.coreRef.current;
    const reticleEl = refs.reticleRef.current;
    const reticleLabelEl = refs.reticleLabelRef.current;
    const mastheadEl = refs.mastheadRef.current;
    const portraitEl = refs.portraitRef.current;

    if (!stageEl || !canvasEl || !reticleEl) return undefined;

    if (reducedMotion || !isFinePointer()) {
      stageEl.style.setProperty('--spot-active', '0');
      stageEl.style.setProperty('--par-x', '0px');
      stageEl.style.setProperty('--par-y', '0px');
      stageEl.setAttribute('data-stage-mode', 'idle');
      reticleEl.setAttribute('data-cursor-mode', 'idle');
      coreEl?.setAttribute('data-cursor-mode', 'idle');
      canvasEl.setAttribute('data-raf-active', 'false');
      if (mastheadEl) {
        mastheadEl.setAttribute('data-sheen-active', 'false');
      }
      return undefined;
    }

    const ctx = typeof canvasEl.getContext === 'function' ? canvasEl.getContext('2d') : null;

    let stageRect: DOMRect | null = null;
    let portraitRect: DOMRect | null = null;
    let mastheadRect: DOMRect | null = null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: OpticalParticle[] = [];
    const ripples: ShutterRipple[] = [];

    let isInView = true;
    let isPointerInside = false;
    let rafId: number | null = null;
    let lastActivity = performance.now();

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let rx = 0;
    let ry = 0;
    let hasInitCursor = false;
    let currentMode = 'idle';
    let currentLabel = '';

    const setReticleMode = (mode: string, label = '') => {
      if (currentMode !== mode) {
        currentMode = mode;
        reticleEl.setAttribute('data-cursor-mode', mode);
        coreEl?.setAttribute('data-cursor-mode', mode);
        stageEl.setAttribute('data-stage-mode', mode);
      }
      if (reticleLabelEl && currentLabel !== label) {
        currentLabel = label;
        reticleLabelEl.textContent = label;
      }
    };

    const syncGeometry = () => {
      stageRect = stageEl.getBoundingClientRect();
      portraitRect = portraitEl ? portraitEl.getBoundingClientRect() : null;
      mastheadRect = mastheadEl ? mastheadEl.getBoundingClientRect() : null;
      const nextW = Math.max(1, Math.round(stageRect.width));
      const nextH = Math.max(1, Math.round(stageRect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW !== width || nextH !== height) {
        width = nextW;
        height = nextH;
        canvasEl.width = Math.round(width * dpr);
        canvasEl.height = Math.round(height * dpr);
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        particles = seedParticles(width, height);
      }
    };

    const invalidateRects = () => {
      stageRect = null;
      portraitRect = null;
      mastheadRect = null;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      canvasEl.setAttribute('data-raf-active', 'false');
    };

    const drawCanvas = (now: number) => {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      // Update & draw monochrome optical dust motes
      const nearIndices: number[] = [];
      const timeSec = now * 0.0005;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]!;
        const driftX = p.bx + Math.sin(timeSec + p.phase) * 5;
        const driftY = p.by + Math.cos(timeSec * 0.85 + p.phase) * 4;

        // Spring gently back to anchor
        p.vx += (driftX - p.x) * 0.025;
        p.vy += (driftY - p.y) * 0.025;

        let alphaBoost = 0;
        if (isPointerInside) {
          const dx = rx - p.x;
          const dy = ry - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < INFLUENCE_RADIUS * INFLUENCE_RADIUS && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / INFLUENCE_RADIUS;
            // Gentle orbital/vortex attraction without chaotic scattering
            const inv = 1 / dist;
            p.vx += (dx * inv * 0.24 - dy * inv * 0.14) * falloff;
            p.vy += (dy * inv * 0.24 + dx * inv * 0.14) * falloff;
            alphaBoost = falloff * 0.28;
            nearIndices.push(i);
          }
        }

        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 241, 234, ${(p.alpha + alphaBoost).toFixed(3)})`;
        ctx.fill();
      }

      // Draw restrained optical constellation lines ONLY inside cursor influence ring (max 2 links/mote)
      if (isPointerInside && nearIndices.length > 1) {
        const connCount = new Uint8Array(particles.length);
        ctx.lineWidth = 0.75;
        for (let a = 0; a < nearIndices.length; a++) {
          const idxA = nearIndices[a]!;
          if (connCount[idxA]! >= 2) continue;
          const pA = particles[idxA]!;
          for (let b = a + 1; b < nearIndices.length; b++) {
            const idxB = nearIndices[b]!;
            if (connCount[idxB]! >= 2) continue;
            const pB = particles[idxB]!;
            const dx = pA.x - pB.x;
            const dy = pA.y - pB.y;
            const dSq = dx * dx + dy * dy;
            if (dSq <= CONNECT_RADIUS * CONNECT_RADIUS) {
              const alpha = (1 - Math.sqrt(dSq) / CONNECT_RADIUS) * 0.13;
              ctx.beginPath();
              ctx.moveTo(pA.x, pA.y);
              ctx.lineTo(pB.x, pB.y);
              ctx.strokeStyle = `rgba(244, 241, 234, ${alpha.toFixed(3)})`;
              ctx.stroke();
              connCount[idxA]! += 1;
              connCount[idxB]! += 1;
              if (connCount[idxA]! >= 2) break;
            }
          }
        }
      }

      // Draw dual-ring shutter ripples on click
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i]!;
        const age = now - rip.startTime;
        if (age >= RIPPLE_TOTAL_MS) {
          ripples.splice(i, 1);
          continue;
        }
        // Primary ring: r 8 -> 98px over 520ms cubic-out
        if (age <= RIPPLE_PRIMARY_MS) {
          const t = age / RIPPLE_PRIMARY_MS;
          const ease = 1 - Math.pow(1 - t, 3);
          const radius = 8 + ease * 90;
          const alpha = (1 - t) * 0.48;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, radius, 0, Math.PI * 2);
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(248, 246, 241, ${alpha.toFixed(3)})`;
          ctx.stroke();
        }
        // Secondary ring: delayed 70ms, r 6 -> 64px over 450ms
        const age2 = age - RIPPLE_SECONDARY_DELAY_MS;
        if (age2 >= 0 && age2 <= RIPPLE_SECONDARY_MS) {
          const t2 = age2 / RIPPLE_SECONDARY_MS;
          const ease2 = 1 - Math.pow(1 - t2, 3);
          const radius2 = 6 + ease2 * 58;
          const alpha2 = (1 - t2) * 0.34;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, radius2, 0, Math.PI * 2);
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(248, 246, 241, ${alpha2.toFixed(3)})`;
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      if (!isInView || document.hidden) {
        stopLoop();
        return;
      }

      const cdx = tx - cx;
      const cdy = ty - cy;
      const coreSettled = Math.abs(cdx) < 0.15 && Math.abs(cdy) < 0.15;
      if (coreSettled) {
        cx = tx;
        cy = ty;
      } else {
        cx += cdx * 0.56;
        cy += cdy * 0.56;
      }

      const dx = tx - rx;
      const dy = ty - ry;
      const reticleSettled = Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15;
      if (reticleSettled) {
        rx = tx;
        ry = ty;
      } else {
        rx += dx * 0.16;
        ry += dy * 0.16;
      }

      if (hasInitCursor) {
        if (coreEl) {
          coreEl.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) translate(-50%, -50%)`;
        }
        reticleEl.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) translate(-50%, -50%)`;
        stageEl.style.setProperty('--spot-x', `${Math.round(rx)}px`);
        stageEl.style.setProperty('--spot-y', `${Math.round(ry)}px`);
      }

      drawCanvas(now);

      const idleElapsed = now - lastActivity;
      if (idleElapsed > IDLE_SLEEP_MS && coreSettled && reticleSettled && ripples.length === 0) {
        stopLoop();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!isInView || document.hidden) return;
      if (rafId === null) {
        canvasEl.setAttribute('data-raf-active', 'true');
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerEnter = () => {
      syncGeometry();
      isPointerInside = true;
      lastActivity = performance.now();
      ensureLoop();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!stageRect) syncGeometry();
      if (!stageRect || stageRect.width <= 0 || stageRect.height <= 0) return;

      isPointerInside = true;
      lastActivity = performance.now();

      const localX = event.clientX - stageRect.left;
      const localY = event.clientY - stageRect.top;

      // Determine contextual cursor mode without blocking pointer events
      const targetEl = event.target instanceof Element ? event.target : null;
      const ctaEl = targetEl?.closest<HTMLElement>('[data-hero-cta]');
      const cardEl = targetEl?.closest<HTMLElement>('[data-hero-card]');

      let nextTx = localX;
      let nextTy = localY;

      if (ctaEl) {
        const ctaRect = ctaEl.getBoundingClientRect();
        const cx = ctaRect.left + ctaRect.width / 2 - stageRect.left;
        const cy = ctaRect.top + ctaRect.height / 2 - stageRect.top;
        // Softly attract reticle toward CTA center
        nextTx = localX + (cx - localX) * 0.22;
        nextTy = localY + (cy - localY) * 0.22;
        setReticleMode('cta', '');
      } else if (cardEl) {
        const label = cardEl.getAttribute('data-cursor-label') || 'VIEW ↗';
        setReticleMode('card', label);
      } else if (
        portraitRect &&
        event.clientX >= portraitRect.left + portraitRect.width * 0.1 &&
        event.clientX <= portraitRect.right - portraitRect.width * 0.1 &&
        event.clientY >= portraitRect.top + portraitRect.height * 0.05 &&
        event.clientY <= portraitRect.bottom
      ) {
        setReticleMode('portrait', '');
      } else {
        setReticleMode('default', '');
      }

      tx = nextTx;
      ty = nextTy;
      if (!hasInitCursor) {
        cx = tx;
        cy = ty;
        rx = tx;
        ry = ty;
        hasInitCursor = true;
      }

      // Strictly bounded parallax (|par-x| <= 4px, |par-y| <= 5px) -> zero portrait intrusion
      const nx = localX / stageRect.width - 0.5;
      const ny = localY / stageRect.height - 0.5;
      const parX = clamp(nx * 7.5, -4, 4);
      const parY = clamp(ny * 9.5, -5, 5);
      stageEl.style.setProperty('--par-x', `${parX.toFixed(2)}px`);
      stageEl.style.setProperty('--par-y', `${parY.toFixed(2)}px`);
      stageEl.style.setProperty('--spot-active', '1');

      // Masthead silver foil sheen coords relative to masthead bounding box
      if (mastheadEl && mastheadRect && mastheadRect.width > 0) {
        const mhX = Math.round(event.clientX - mastheadRect.left);
        const mhY = Math.round(event.clientY - mastheadRect.top);
        mastheadEl.style.setProperty('--mh-x', `${mhX}px`);
        mastheadEl.style.setProperty('--mh-y', `${mhY}px`);
        mastheadEl.setAttribute('data-sheen-active', 'true');
      }

      ensureLoop();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!stageRect) syncGeometry();
      if (!stageRect) return;
      lastActivity = performance.now();
      reticleEl.setAttribute('data-pressed', 'true');
      const localX = event.clientX - stageRect.left;
      const localY = event.clientY - stageRect.top;
      ripples.push({ x: localX, y: localY, startTime: performance.now() });
      if (ripples.length > 6) ripples.shift();
      ensureLoop();
    };

    const handlePointerUp = () => {
      reticleEl.removeAttribute('data-pressed');
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      invalidateRects();
      reticleEl.removeAttribute('data-pressed');
      setReticleMode('idle', '');
      stageEl.style.setProperty('--spot-active', '0');
      stageEl.style.setProperty('--par-x', '0px');
      stageEl.style.setProperty('--par-y', '0px');
      if (mastheadEl) {
        mastheadEl.setAttribute('data-sheen-active', 'false');
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isInView && (isPointerInside || ripples.length > 0)) {
        lastActivity = performance.now();
        ensureLoop();
      }
    };

    syncGeometry();
    // Draw one serene initial static dust frame so canvas isn't blank before hover, then sleep!
    drawCanvas(performance.now());
    canvasEl.setAttribute('data-raf-active', 'false');

    stageEl.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    stageEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    stageEl.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    stageEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('resize', invalidateRects, { passive: true });
    window.addEventListener('scroll', invalidateRects, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInView = entry.isIntersecting;
          if (!isInView) {
            stopLoop();
          }
        },
        { threshold: 0.02 },
      );
      io.observe(stageEl);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(() => {
        invalidateRects();
        syncGeometry();
        if (rafId === null) {
          drawCanvas(performance.now());
        }
      });
      ro.observe(stageEl);
    }

    return () => {
      stopLoop();
      stageEl.removeEventListener('pointerenter', handlePointerEnter);
      stageEl.removeEventListener('pointermove', handlePointerMove);
      stageEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      stageEl.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', invalidateRects);
      window.removeEventListener('scroll', invalidateRects);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      io?.disconnect();
      ro?.disconnect();
    };
  }, [refs.stageRef, refs.canvasRef, refs.coreRef, refs.reticleRef, refs.reticleLabelRef, refs.mastheadRef, refs.portraitRef, reducedMotion]);
}

/**
 * 3D perspective tilt + specular optical sheen for the 4 Hero collage cards (VHC-W12-02).
 * Strictly preserves base static tilt (--tilt) and clamps 3D tilt <= 6.5deg.
 */
export function useHeroCardTiltHandlers(reducedMotion: boolean) {
  const rafRef = useRef<number | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const pendingRef = useRef<{
    el: HTMLElement;
    rx: number;
    ry: number;
    mx: number;
    my: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      pendingRef.current = null;
    };
  }, []);

  const onPointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || !isFinePointer()) return;
      rectRef.current = event.currentTarget.getBoundingClientRect();
    },
    [reducedMotion],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || !isFinePointer()) return;
      const el = event.currentTarget;
      const rect = rectRef.current ?? (rectRef.current = el.getBoundingClientRect());
      if (rect.width <= 0 || rect.height <= 0) return;

      const mx = Math.round(event.clientX - rect.left);
      const my = Math.round(event.clientY - rect.top);
      const cx = (event.clientX - rect.left) / rect.width - 0.5;
      const cy = (event.clientY - rect.top) / rect.height - 0.5;

      pendingRef.current = {
        el,
        rx: clamp(-cy * 11, -6.5, 6.5),
        ry: clamp(cx * 11, -6.5, 6.5),
        mx,
        my,
      };

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const next = pendingRef.current;
          if (!next) return;
          next.el.style.setProperty('--tilt-rx', `${next.rx.toFixed(2)}deg`);
          next.el.style.setProperty('--tilt-ry', `${next.ry.toFixed(2)}deg`);
          next.el.style.setProperty('--card-mx', `${next.mx}px`);
          next.el.style.setProperty('--card-my', `${next.my}px`);
          next.el.style.setProperty('--card-sheen', '1');
          next.el.style.setProperty('--hover-scale', '1.022');
        });
      }
    },
    [reducedMotion],
  );

  const onPointerLeave = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    rectRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    const el = event.currentTarget;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
    el.style.setProperty('--card-sheen', '0');
    el.style.setProperty('--hover-scale', '1');
  }, []);

  return { onPointerEnter, onPointerMove, onPointerLeave };
}
