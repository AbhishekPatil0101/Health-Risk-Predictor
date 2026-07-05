import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default function Dashboard() {
  const [accuracy, setAccuracy] = useState({ knn: null, rf: null });
  const [history, setHistory]   = useState([]);
  const chartRef  = useRef(null);
  const chartInst = useRef(null);
  const navigate  = useNavigate();

  useEffect(() => {
    // Load accuracy
    fetch('http://127.0.0.1:5050/api/accuracy')
      .then(r => r.json())
      .then(d => setAccuracy(d))
      .catch(() => {});

    // Load history from localStorage
    const h = JSON.parse(localStorage.getItem('hrp_history') || '[]');
    setHistory(h);
  }, []);

  useEffect(() => {
    if (!accuracy.knn || !accuracy.rf) return;
    if (chartInst.current) chartInst.current.destroy();

    chartInst.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: ['KNN', 'Random Forest'],
        datasets: [{
          label: 'Accuracy (%)',
          data: [accuracy.knn, accuracy.rf],
          backgroundColor: ['#93c5fd', '#6ee7b7'],
          borderColor:     ['#2563eb', '#16a34a'],
          borderWidth: 2,
          borderRadius: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 60, max: 100, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false } }
        }
      }
    });
  }, [accuracy]);

  const riskCount   = history.filter(h => h.knn === 1 || h.rf === 1).length;
  const safeCount   = history.length - riskCount;

  return (
    <div className="layout">
      <Navbar />
      <div className="main-content">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Overview of model accuracy and prediction history</p>
        </div>

<div className="stat-grid">
  <div className="stat-card">
    <div className="stat-label">KNN Accuracy</div>
    <div className="stat-value">{accuracy.knn ?? '—'}%</div>
    <div className="stat-sub">Diabetes Dataset</div>
  </div>
  <div className="stat-card">
    <div className="stat-label">Random Forest Accuracy</div>
    <div className="stat-value">{accuracy.rf ?? '—'}%</div>
    <div className="stat-sub">Heart Disease Dataset</div>
  </div>
  <div className="stat-card">
    <div className="stat-label">Total Predictions</div>
    <div className="stat-value">{history.length}</div>
    <div className="stat-sub">This session</div>
  </div>
  <div className="stat-card">
    <div className="stat-label">At-Risk Predictions</div>
    <div className="stat-value" style={{ color: 'var(--danger)' }}>{riskCount}</div>
    <div className="stat-sub">{safeCount} safe predictions</div>
  </div>
</div>
        {/* Chart */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2>Algorithm Accuracy Comparison</h2>
          <div className="chart-wrap">
            <canvas ref={chartRef}></canvas>
          </div>
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => navigate('/predict')}>
            🔍 New Prediction
          </button>
          <button className="btn btn-outline" onClick={() => navigate('/report')}>
            📊 View Reports
          </button>
        </div>
      </div>
    </div>
  );
}