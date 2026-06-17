import HalvingCountdown from './components/HalvingCountdown/HalvingCountdown';
import DifficultyTracker from './components/DifficultyTracker/DifficultyTracker';
import DifficultyHistoryChart from './components/DifficultyTracker/DifficultyHistoryChart';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-logo">₿</div>
        <div>
          <h1>BitDevs Cotonou</h1>
          <p>Halving Tracker & Difficulty Monitor</p>
        </div>
        <div className="app-network">
          <span className="app-dot" />
          Mainnet
        </div>
      </header>

      <main className="app-grid">
        <HalvingCountdown />
        <DifficultyTracker />
        <DifficultyHistoryChart />
      </main>

      <footer className="app-footer">
        Données : <a href="https://mempool.space" target="_blank" rel="noreferrer">mempool.space</a>
        &nbsp;· BitDevs Cotonou 🇧🇯
      </footer>
    </div>
  );
}