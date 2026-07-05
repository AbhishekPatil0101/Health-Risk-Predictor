import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

export default function Report() {
  const [last, setLast]       = useState(null);
  const [history, setHistory] = useState([]);
  const chartRef  = useRef(null);
  const chartInst = useRef(null);
  const navigate  = useNavigate();

  useEffect(() => {
    const l = JSON.parse(localStorage.getItem('hrp_last')    || 'null');
    const h = JSON.parse(localStorage.getItem('hrp_history') || '[]');
    setLast(l);
    setHistory(h);
  }, []);

  useEffect(() => {
    if (!last || !chartRef.current) return;
    if (chartInst.current) chartInst.current.destroy();

    chartInst.current = new Chart(chartRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Risk %', 'Safe %'],
        datasets: [{
          data: [last.probability, 100 - last.probability],
          backgroundColor: ['#fca5a5', '#bbf7d0'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        cutout: '60%',
      }
    });
  }, [last]);

  if (!last) return (
    <div className="layout">
      <Navbar />
      <div className="main-content">
        <div className="page-header"><h1>Reports</h1></div>
        <div className="card">
          <p style={{ color: 'var(--muted)' }}>
            No predictions yet.{' '}
            <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => navigate('/predict')}>
              Make one →
            </span>
          </p>
        </div>
      </div>
    </div>
  );

  const atRisk = last.prediction === 1;
  const isHeart = last.type === 'Heart';

  return (
    <div className="layout">
      <Navbar />
      <div className="main-content">
        <div className="page-header">
          <h1>Prediction Report</h1>
          <p>Latest result from {last.date}</p>
        </div>

        {/* Result summary */}
        <div className={`result-box ${atRisk ? 'risk' : 'safe'}`} style={{ marginBottom: 20 }}>
          <h3>
            {atRisk
              ? (isHeart ? '⚠️ Heart Disease Risk Detected' : '⚠️ Diabetes Risk Detected')
              : (isHeart ? '✅ Low Heart Disease Risk'       : '✅ Low Diabetes Risk')}
          </h3>
          <p style={{ fontSize: '.9rem' }}>
            {atRisk
              ? 'The model indicates a risk. Please consult a medical professional for further testing.'
              : 'The model indicates low risk. Continue maintaining a healthy lifestyle.'}
          </p>
        </div>

        {/* Algorithm cards */}
        <div className="algo-compare">
          <div className="algo-card">
            <div className="algo-name">
              {isHeart ? ' Random Forest' : ' KNN Model'}
            </div>
            <div className="algo-prob">{last.probability}%</div>
            <div className={`algo-label ${atRisk ? 'positive' : 'negative'}`}>
              {atRisk
                ? (isHeart ? 'Heart Disease' : 'Diabetic')
                : (isHeart ? 'No Heart Disease' : 'Non-Diabetic')}
            </div>
          </div>
          <div className="algo-card">
            <div className="algo-name">📊 Dataset Used</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: 8 }}>
              {isHeart ? 'Cleveland Heart' : 'Pima Indians'}
            </div>
            <div className="algo-label" style={{ background: '#eff6ff', color: 'var(--primary)', marginTop: 6 }}>
              {last.type} Dataset
            </div>
          </div>
        </div>

        {/* Chart + Input summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          <div className="card">
            <h2>Risk Probability Chart</h2>
            <div className="chart-wrap">
              <canvas ref={chartRef}></canvas>
            </div>
          </div>
          <div className="card">
            <h2>Patient Input Summary</h2>
            <table style={{ width: '100%', fontSize: '.88rem', borderCollapse: 'collapse' }}>
              <tbody>
                {(isHeart ? [
  ['Age',                    last.age      + ' years'],
  ['Sex',                    last.sex == 1 ? 'Male' : 'Female'],
  ['Chest Pain Type',        last.cp],
  ['Resting BP',             last.trestbps + ' mmHg'],
  ['Cholesterol',            last.chol     + ' mg/dL'],
  ['Max Heart Rate',         last.thalach  + ' bpm'],
  ['ST Depression',          last.oldpeak],
] : [
  ['Age',                    last.age      + ' years'],
  ['Glucose',                last.glucose  + ' mg/dL'],
  ['Blood Pressure',         last.bp       + ' mmHg'],
  ['BMI',                    last.bmi      + ' kg/m²'],
  ['Insulin',                last.insulin  + ' µU/mL'],
  ['Skin Thickness',         last.skin     + ' mm'],
  ['Diabetes Pedigree Fn',   last.dpf],
]).map(([k, v]) => (
  <tr key={k}>
    <td style={{ padding: '8px 0', color: 'var(--muted)', borderBottom: '1px solid var(--border)', width: '55%' }}>{k}</td>
    <td style={{ padding: '8px 0', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>{v}</td>
  </tr>
))}
              </tbody>
            </table>
          </div>
        </div>

        {/* History table */}
        <div className="card">
          <h2>Prediction History</h2>
          {history.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No history yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Age</th>
                    <th>Probability</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => (
                    <tr key={i}>
                      <td>{h.date}</td>
                      <td>{h.type}</td>
                      <td>{h.age}</td>
                      <td>{h.probability}%</td>
                      <td>
                        <span className={`badge ${h.prediction === 1 ? 'risk' : 'no-risk'}`}>
                          {h.prediction === 1 ? 'At Risk' : 'Safe'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div style={{ marginTop: 20 }}>
          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => navigate('/predict')}>
            🔍 New Prediction
          </button>
        </div>
      </div>
    </div>
  );
}