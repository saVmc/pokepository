'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

import './StaggeredPanel.css';

export default function StaggeredPanel({
  open = false,
  onClose,
  position = 'right',
  colors = ['#B497CF', '#5227FF'],
  closeOnClickAway = true,
  label,
  className,
  children
}) {
  const panelRef = useRef(null);
  const preLayersRef = useRef(null);
  const preLayerElsRef = useRef([]);
  const openTlRef = useRef(null);
  const closeTweenRef = useRef(null);
  const placedRef = useRef(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      if (!panel) return;

      let preLayers = [];
      if (preContainer) {
        preLayers = Array.from(preContainer.querySelectorAll('.sp-prelayer'));
      }
      preLayerElsRef.current = preLayers;

      const offscreen = position === 'left' ? -100 : 100;
      gsap.set([panel, ...preLayers], { xPercent: offscreen, opacity: 1 });
      if (preContainer) gsap.set(preContainer, { xPercent: 0, opacity: 1 });
      placedRef.current = true;
    });
    return () => ctx.revert();
  }, [position]);

  const playOpen = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return;

    openTlRef.current?.kill();
    closeTweenRef.current?.kill();
    closeTweenRef.current = null;

    const itemEls = Array.from(panel.querySelectorAll('.sp-item'));
    const offscreen = position === 'left' ? -100 : 100;

    if (itemEls.length) gsap.set(itemEls, { y: 26, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    layers.forEach((el, i) => {
      tl.fromTo(el, { xPercent: offscreen }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * 0.07);
    });

    const lastTime = layers.length ? (layers.length - 1) * 0.07 : 0;
    const panelInsertTime = lastTime + (layers.length ? 0.08 : 0);
    const panelDuration = 0.65;

    tl.fromTo(panel, { xPercent: offscreen }, { xPercent: 0, duration: panelDuration, ease: 'power4.out' }, panelInsertTime);

    if (itemEls.length) {
      tl.to(
        itemEls,
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power4.out',
          stagger: { each: 0.07, from: 'start' },
          onComplete: () => gsap.set(itemEls, { clearProps: 'opacity,transform' })
        },
        panelInsertTime + panelDuration * 0.15
      );
    }

    openTlRef.current = tl;
    tl.play(0);
  }, [position]);

  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;

    const panel = panelRef.current;
    if (!panel) return;

    closeTweenRef.current?.kill();
    const offscreen = position === 'left' ? -100 : 100;
    closeTweenRef.current = gsap.to([...preLayerElsRef.current, panel], {
      xPercent: offscreen,
      duration: 0.32,
      ease: 'power3.in',
      overwrite: 'auto'
    });
  }, [position]);

  useEffect(() => {
    if (!placedRef.current) return;
    if (open) playOpen();
    else playClose();
  }, [open, playOpen, playClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = event => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      className={(className ? className + ' ' : '') + 'staggered-panel-wrapper'}
      data-position={position}
      data-open={open || undefined}
    >
      {closeOnClickAway && (
        <button
          type="button"
          className="sp-scrim"
          aria-label="Close panel"
          tabIndex={open ? 0 : -1}
          onClick={() => onClose?.()}
        />
      )}

      <div ref={preLayersRef} className="sp-prelayers" aria-hidden="true">
        {(colors.length ? colors.slice(0, 3) : ['#1e1e22', '#35353c']).map((c, i) => (
          <div key={i} className="sp-prelayer" style={{ background: c }} />
        ))}
      </div>

      <aside ref={panelRef} className="staggered-panel" aria-label={label} aria-hidden={!open}>
        <div className="sp-inner">{children}</div>
      </aside>
    </div>
  );
}
