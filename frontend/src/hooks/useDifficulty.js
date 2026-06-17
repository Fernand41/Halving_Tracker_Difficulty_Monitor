import { useState, useEffect, useRef } from 'react';
import { getDifficulty } from '../services/api';

export function useDifficulty(refreshInterval = 60000) {
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [notifPerm, setNotifPerm] = useState(Notification.permission);
  const lastAlertRef              = useRef(null);

  async function requestNotifPermission() {
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    return perm;
  }

  function sendNotification(title, body) {
    if (Notification.permission !== 'granted') return;
    const now = Date.now();
    if (lastAlertRef.current && now - lastAlertRef.current < 600000) return;
    lastAlertRef.current = now;
    new Notification(title, { body, icon: '/bitcoin-icon.png' });
  }

  async function load() {
    try {
      setError(null);
      const result = await getDifficulty();
      setData(result);
      if (result.alert_triggered) {
        const direction = result.direction === 'faster'
          ? '🚀 Blocs plus rapides que prévu'
          : '🐢 Blocs plus lents que prévu';
        sendNotification(
          '⚡ Alerte difficulté Bitcoin',
          `${direction} (${result.avg_block_time_min} min/bloc). ${result.message}`
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  return { data, loading, error, notifPerm, requestNotifPermission, refresh: load };
}