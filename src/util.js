import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

export const asset = (value) => {
  if (/^https?:\/\//i.test(value)) return value;
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${String(value).replace(/^\//, '')}`;
};

export function useCopy() {
  const [copied, setCopied] = useState(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async (text, key) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(key);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1800);
  }, []);
  return [copied, copy];
}

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ autoRaf: true, anchors: true, smoothWheel: true, syncTouch: false, respectReducedMotion: true, duration: 1.05 });
    return () => lenis.destroy();
  }, []);
}

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadText(text, filename, type = 'text/plain;charset=utf-8') {
  saveBlob(new Blob([text], { type }), filename);
}

export function slugify(value, fallback = 'image') {
  return String(value || fallback).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || fallback;
}
