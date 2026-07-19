'use client';
import { useEffect } from 'react';

export default function FaviconUpdater() {
  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((settings) => {
        if (settings.tab_logo) {
          const link = document.querySelector('link[rel="icon"]');
          if (link) link.href = `/api/download?path=${settings.tab_logo}`;
        }
      })
      .catch(() => {});
  }, []);
  return null;
}
