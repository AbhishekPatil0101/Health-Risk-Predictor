import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const diabetesFields = [
  { key: 'pregnancies', label: 'Pregnancies',                unit: 'count', min: 0,  max: 20,  step: 1,     placeholder: 'e.g. 2' },
  { key: 'glucose',     label: 'Glucose Level',              unit: 'mg/dL', min: 50, max: 300, step: 1,     placeholder: 'e.g. 120' },
  { key: 'bp',          label: 'Blood Pressure',             unit: 'mmHg',  min: 40, max: 200, step: 1,     placeholder: 'e.g. 80' },
  { key: 'skin',        label: 'Skin Thickness',             unit: 'mm',    min: 0,  max: 100, step: 1,     placeholder: 'e.g. 20' },
  { key: 'insulin',     label: 'Insulin',                    unit: 'µU/mL', min: 0,  max: 800, step: 1,     placeholder: 'e.g. 85' },
  { key: 'bmi',         label: 'BMI',                        unit: 'kg/m²', min: 10, max: 70,  step: 0.1,   placeholder: 'e.g. 24.5' },
  { key: 'dpf',         label: 'Diabetes Pedigree Function', unit: '',      min: 0,  max: 3,   step: 0.001, placeholder: 'e.g. 0.627' },
  { key: 'age',         label: 'Age',                        unit: 'years', min: 1,  max: 120, step: 1,     placeholder: 'e.g. 35' },
];

const heartFields = [
  { key: 'age',      label: 'Age',                        unit: 'years',         min: 1,   max: 120, step: 1,   placeholder: 'e.g. 52' },
  { key: 'sex',      label: 'Sex',                        unit: '0=Female 1=Male', min: 0, max: 1,   step: 1,   placeholder: '0 or 1' },
  { key: 'cp',       label: 'Chest Pain Type',            unit: '0-3',           min: 0,   max: 3,   step: 1,   placeholder: '0,1,2 or 3' },
  { key: 'trestbps', label: 'Resting Blood Pressure',     unit: 'mmHg',          min: 80,  max: 200, step: 1,   placeholder: 'e.g. 120' },
  { key: 'chol',     label: 'Cholesterol',                unit: 'mg/dL',         min: 100, max: 600, step: 1,   placeholder: 'e.g. 200' },
  { key: 'fbs',      label: 'Fasting Blood Sugar > 120?', unit: '0=No 1=Yes',    min: 0,   max: 1,   step: 1,   placeholder: '0 or 1' },
  { key: 'thalach',  label: 'Max Heart Rate',             unit: 'bpm',           min: 60,  max: 220, step: 1,   placeholder: 'e.g. 150' },
  { key: 'exang',    label: 'Exercise Induced Angina',    unit: '0=No 1=Yes',    min: 0,   max: 1,   step: 1,   placeholder: '0 or 1' },
  { key: 'oldpeak',  label: 'ST Depression',              unit: '',              min: 0,   max: 10,  step: 0.1, placeholder: 'e.g. 1.5' },
];

export default function Predict() {
  const [tab, setTab]       = useState('diabetes');
  const [dForm, setDForm]   = useState({});
  const [hForm, setHForm]   = useState({});
  const [error, setError]   = useState('');
  const [loading, setLoad]  = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoad(true);

    const isDiabetes = tab === 'diabetes';
    const url  = isDiabetes
      ? 'http://127.0.0.1:5050/api/predict/diabetes'
      : 'http://127.0.0.1:5050/api/predict/heart';
    const body = isDiabetes ? dForm : hForm;

    try {
      const res  = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }

      const entry = {
        type:        isDiabetes ? 'Diabetes' : 'Heart',
        ...body,
        prediction:  data.prediction,
        probability: data.probability,
        date:        new Date().toLocaleString(),
      };

      const history = JSON.parse(localStorage.getItem('hrp_history') || '[]');
      history.unshift(entry);
      localStorage.setItem('hrp_history', JSON.stringify(history.slice(0, 50)));
      localStorage.setItem('hrp_last', JSON.stringify(entry));

      navigate('/report');
    } catch {
      setError('Cannot connect to server. Is Flask running?');
    } finally {
      setLoad(false);
    }
  };

  const fields  = tab === 'diabetes' ? diabetesFields : heartFields;
  const form    = tab === 'diabetes' ? dForm : hForm;
  const setForm = tab === 'diabetes' ? setDForm : setHForm;

  return (
    <div className="layout">
      <Navbar />
      <div className="main-content">
        <div className="page-header">
          <h1>Health Risk Prediction</h1>
          <p>Select prediction type and enter patient details</p>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <button
            className={`btn ${tab === 'diabetes' ? 'btn-primary' : 'btn-outline'}`}
            style={{ width: 'auto' }}
            onClick={() => setTab('diabetes')}
          >
             Diabetes (KNN)
          </button>
          <button
            className={`btn ${tab === 'heart' ? 'btn-primary' : 'btn-outline'}`}
            style={{ width: 'auto' }}
            onClick={() => setTab('heart')}
          >
             Heart Disease (Random Forest)
          </button>
        </div>

        <div className="card">
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="predict-grid">
              {fields.map(f => (
                <div className="form-group" key={f.key}>
                  <label>
                    {f.label}{' '}
                    {f.unit && <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({f.unit})</span>}
                  </label>
                  <input
                    type="number"
                    placeholder={f.placeholder}
                    min={f.min} max={f.max} step={f.step}
                    value={form[f.key] || ''}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    required
                  />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" type="submit" style={{ width: 'auto', minWidth: 180 }} disabled={loading}>
                {loading ? 'Predicting...' : '🔍 Predict Now'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setForm({})}>
                Clear
              </button>
            </div>
          </form>
        </div>

        {/* Info panel */}
  <div className="card" style={{ marginTop: 24, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
  <h2 style={{ color: 'var(--primary)', marginBottom: 16 }}>
    ℹ️ How to fill the form?
  </h2>

  {tab === 'diabetes' ? (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, fontSize: '.85rem', color: 'var(--muted)' }}>
      <div>
        <strong style={{ color: 'var(--text)' }}> Pregnancies</strong><br/>
        Number of times pregnant.<br/>
        Enter 0 if never pregnant.
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Glucose Level</strong><br/>
        Blood sugar level in mg/dL.<br/>
        Normal: 70–100 | High risk: above 140
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Blood Pressure</strong><br/>
        Diastolic blood pressure in mmHg.<br/>
        Normal: below 80 | High: above 90
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Skin Thickness</strong><br/>
        Tricep skin fold thickness in mm.<br/>
        Average range: 20–30 mm
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Insulin</strong><br/>
        2-hour serum insulin in µU/mL.<br/>
        Normal: 16–166 | Enter 0 if unknown
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> BMI</strong><br/>
        Body Mass Index = weight ÷ height²<br/>
        Normal: 18.5–24.9 | Obese: above 30
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Diabetes Pedigree</strong><br/>
        Family history score (0.0 – 2.5)<br/>
        Higher value = more family history
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Age</strong><br/>
        Patient age in years.<br/>
        Risk increases above 45 years
      </div>
    </div>
  ) : (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, fontSize: '.85rem', color: 'var(--muted)' }}>
      <div>
        <strong style={{ color: 'var(--text)' }}> Age</strong><br/>
        Patient age in years.<br/>
        Risk increases above 45 years
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Sex</strong><br/>
        Enter 0 for Female<br/>
        Enter 1 for Male
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Chest Pain Type</strong><br/>
        0 = Typical angina (common chest pain)<br/>
        1 = Atypical angina (unusual pain)<br/>
        2 = Non-anginal pain (not heart related)<br/>
        3 = Asymptomatic (no pain at all)
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Resting Blood Pressure</strong><br/>
        Blood pressure at rest in mmHg.<br/>
        Normal: below 120 | High: above 140
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Cholesterol</strong><br/>
        Serum cholesterol in mg/dL.<br/>
        Normal: below 200 | High: above 240
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Fasting Blood Sugar</strong><br/>
        Is your fasting blood sugar above 120?<br/>
        Enter 1 for Yes | Enter 0 for No
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Max Heart Rate</strong><br/>
        Maximum heart rate during exercise.<br/>
        Normal range: 100–200 bpm
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> Exercise Angina</strong><br/>
        Chest pain during exercise?<br/>
        Enter 1 for Yes | Enter 0 for No
      </div>
      <div>
        <strong style={{ color: 'var(--text)' }}> ST Depression</strong><br/>
        ECG reading during exercise vs rest.<br/>
        Normal = 0 | Higher value = more risk
      </div>
    </div>
  )}
</div>
      </div>
    </div>
  );
}