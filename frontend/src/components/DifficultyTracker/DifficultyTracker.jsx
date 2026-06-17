import { useDifficulty } from '../../hooks/useDifficulty';
import { formatNumber, deviationColor } from '../../utils/format';
import './DifficultyTracker.css';

export default function DifficultyTracker() {
  const { data, loading, error, notifPerm, requestNotifPermission, refresh } = useDifficulty(60000);

  if (loading) return <div className="dt-card dt-loading">Chargement difficulté...</div>;
  if (error)   return <div className="dt-card dt-error">Erreur : {error} <button onClick={refresh}>Réessayer</button></div>;
  if (!data)   return null;

  const epochProgress = (data.blocks_into_epoch / 2016) * 100;
  const devColor      = deviationColor(data.deviation_percent);
  const isFaster      = data.direction === 'faster';

  return (
    <div className="dt-card">
      <div className="dt-header">
        <span className="dt-badge">Epoch #{data.epoch_number}</span>
        <h2>Ajustement de Difficulté</h2>
        <p className="dt-subtext">Toutes les 2016 blocs (~2 semaines)</p>
      </div>

      {notifPerm !== 'granted' && (
        <div className="dt-notif-banner">
          <span>🔔 Activez les notifications pour les alertes de déviation</span>
          <button onClick={requestNotifPermission}>Activer</button>
        </div>
      )}

      {data.alert_triggered && (
        <div className={`dt-alert ${isFaster ? 'dt-alert-fast' : 'dt-alert-slow'}`}>
          {isFaster ? '🚀' : '🐢'} {data.message}
        </div>
      )}

      <div className="dt-gauge-wrap">
        <div className="dt-gauge-label">
          <span>Temps moyen par bloc</span>
          <span style={{ color: devColor, fontWeight: 700 }}>
            {data.avg_block_time_min} min
          </span>
        </div>
        <div className="dt-gauge-bar">
          <div className="dt-gauge-target" title="Cible : 10 min" />
          <div
            className="dt-gauge-fill"
            style={{
              width: `${Math.min(100, (data.avg_block_time_sec / 1200) * 100)}%`,
              background: devColor
            }}
          />
        </div>
        <div className="dt-gauge-scale">
          <span>0 min</span>
          <span>10 min ← cible</span>
          <span>20 min</span>
        </div>
      </div>

      <div className="dt-stats">
        <div className="dt-stat">
          <span className="dt-stat-label">Déviation</span>
          <span className="dt-stat-val" style={{ color: devColor }}>
            {data.deviation_percent > 0 ? '+' : ''}{data.deviation_percent}%
          </span>
        </div>
        <div className="dt-stat">
          <span className="dt-stat-label">Ajustement prévu</span>
          <span className="dt-stat-val" style={{ color: data.estimated_adjustment > 0 ? '#22c55e' : '#ef4444' }}>
            {data.estimated_adjustment > 0 ? '+' : ''}{data.estimated_adjustment}%
          </span>
        </div>
        <div className="dt-stat">
          <span className="dt-stat-label">Blocs dans l'epoch</span>
          <span className="dt-stat-val">{formatNumber(data.blocks_into_epoch)} / 2016</span>
        </div>
        <div className="dt-stat">
          <span className="dt-stat-label">Avant ajustement</span>
          <span className="dt-stat-val">{formatNumber(data.blocks_until_adjust)} blocs</span>
        </div>
      </div>

      <div className="dt-epoch-wrap">
        <div className="dt-epoch-label">
          <span>Progression epoch</span>
          <span>{epochProgress.toFixed(1)}%</span>
        </div>
        <div className="dt-epoch-bar">
          <div className="dt-epoch-fill" style={{ width: `${epochProgress}%` }} />
        </div>
      </div>

      <div className="dt-explain">
        <span className="dt-explain-icon">{isFaster ? '📈' : '📉'}</span>
        <p>
          {isFaster
            ? `Les mineurs produisent des blocs plus vite que 10 min. Au prochain epoch, la difficulté va augmenter d'environ ${Math.abs(data.estimated_adjustment).toFixed(1)}% pour ralentir la cadence.`
            : `Les blocs sortent plus lentement que prévu. La difficulté va baisser d'environ ${Math.abs(data.estimated_adjustment).toFixed(1)}% pour revenir à 10 min/bloc.`
          }
        </p>
      </div>

      <div className="dt-footer">
        Bloc actuel : <strong>{formatNumber(data.current_height)}</strong>
        &nbsp;· Seuil d'alerte : {data.alert_threshold}% de déviation
      </div>
    </div>
  );
}