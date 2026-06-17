import { useState, useEffect } from 'react';
import { useHalving } from '../../hooks/useHalving';
import { secondsToCountdown, formatNumber, formatDate } from '../../utils/format';
import './HalvingCountdown.css';

export default function HalvingCountdown() {
  const { data, loading, error, refresh } = useHalving(60000);
  const [countdown, setCountdown] = useState(null);
  const [elapsed, setElapsed]     = useState(0);

  useEffect(() => {
    if (!data) return;
    setElapsed(0);
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, [data]);

  useEffect(() => {
    if (!data) return;
    const remaining = Math.max(0, data.seconds_remaining - elapsed);
    setCountdown(secondsToCountdown(remaining));
  }, [elapsed, data]);

  if (loading) return <div className="hc-card hc-loading">Chargement des données Bitcoin...</div>;
  if (error)   return <div className="hc-card hc-error">Erreur : {error} <button onClick={refresh}>Réessayer</button></div>;
  if (!data)   return null;

  const progress = ((210000 - data.blocks_remaining) / 210000) * 100;

  return (
    <div className="hc-card">
      <div className="hc-header">
        <span className="hc-badge">Halving #{data.halving_number}</span>
        <h2>Prochain Halving Bitcoin</h2>
        <p className="hc-subtext">Bloc cible : <strong>{formatNumber(data.next_halving_block)}</strong></p>
      </div>

      {countdown && (
        <div className="hc-countdown">
          <div className="hc-unit">
            <span className="hc-num">{String(countdown.days).padStart(3, '0')}</span>
            <span className="hc-label">jours</span>
          </div>
          <span className="hc-sep">:</span>
          <div className="hc-unit">
            <span className="hc-num">{String(countdown.hours).padStart(2, '0')}</span>
            <span className="hc-label">heures</span>
          </div>
          <span className="hc-sep">:</span>
          <div className="hc-unit">
            <span className="hc-num">{String(countdown.minutes).padStart(2, '0')}</span>
            <span className="hc-label">min</span>
          </div>
          <span className="hc-sep">:</span>
          <div className="hc-unit">
            <span className="hc-num">{String(countdown.seconds).padStart(2, '0')}</span>
            <span className="hc-label">sec</span>
          </div>
        </div>
      )}

      <div className="hc-progress-wrap">
        <div className="hc-progress-bar">
          <div className="hc-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="hc-progress-labels">
          <span>Bloc {formatNumber(data.current_height)}</span>
          <span>{progress.toFixed(2)}%</span>
          <span>Bloc {formatNumber(data.next_halving_block)}</span>
        </div>
      </div>

      <div className="hc-infos">
        <div className="hc-info-item">
          <span className="hc-info-label">Blocs restants</span>
          <span className="hc-info-val">{formatNumber(data.blocks_remaining)}</span>
        </div>
        <div className="hc-info-item">
          <span className="hc-info-label">Date estimée</span>
          <span className="hc-info-val">{formatDate(data.estimated_date)}</span>
        </div>
        <div className="hc-info-item">
          <span className="hc-info-label">Date théorique (10 min)</span>
          <span className="hc-info-val hc-muted">{formatDate(data.theoretical_date)}</span>
        </div>
        <div className="hc-info-item">
          <span className="hc-info-label">Récompense actuelle</span>
          <span className="hc-info-val">{data.current_reward_btc} BTC</span>
        </div>
        <div className="hc-info-item">
          <span className="hc-info-label">Après halving</span>
          <span className="hc-info-val hc-orange">{data.next_reward_btc} BTC</span>
        </div>
      </div>

      <div className={`hc-timing ${data.early_or_late}`}>
        {data.early_or_late === 'early'
          ? `⚡ Halving précoce — ${data.diff_days} jours avant la date théorique`
          : `🐢 Halving tardif — ${data.diff_days} jours après la date théorique`}
      </div>

      <div className="hc-footer">
        Temps moyen par bloc : <strong>{(data.avg_block_time_sec / 60).toFixed(1)} min</strong>
        &nbsp;· Mise à jour toutes les 60s
      </div>
    </div>
  );
}