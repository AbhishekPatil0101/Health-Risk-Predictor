import pandas as pd
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score
import pickle
import os

os.makedirs('artifacts', exist_ok=True)


def train_diabetes_knn():
    df = pd.read_csv('diabetes.csv')

    for col in ['Glucose','BloodPressure','SkinThickness','Insulin','BMI']:
        df[col] = df[col].replace(0, np.nan)
    df.fillna(df.median(), inplace=True)

    X = df.drop('Outcome', axis=1)
    y = df['Outcome']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    scaler = StandardScaler()
    X_train_sc = scaler.fit_transform(X_train)
    X_test_sc  = scaler.transform(X_test)

    knn = KNeighborsClassifier(n_neighbors=5)
    knn.fit(X_train_sc, y_train)
    acc = round(accuracy_score(y_test, knn.predict(X_test_sc)) * 100, 2)

    pickle.dump(knn,    open('artifacts/knn_model.pkl',    'wb'))
    pickle.dump(scaler, open('artifacts/knn_scaler.pkl',   'wb'))

    return acc


def train_heart_rf():
    df = pd.read_csv('heart.csv')
    df.fillna(df.median(), inplace=True)

    X = df.drop('target', axis=1)
    y = df['target']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    
    rf = RandomForestClassifier(
        n_estimators=100,
        max_depth=5,
        min_samples_split=10,
        random_state=42
    )
    rf.fit(X_train, y_train)
    acc = round(accuracy_score(y_test, rf.predict(X_test)) * 100, 2)

    pickle.dump(rf, open('artifacts/rf_model.pkl', 'wb'))
    return acc


def train_models():
    print("Training KNN on Diabetes dataset...")
    knn_acc = train_diabetes_knn()

    print("Training Random Forest on Heart Disease dataset...")
    rf_acc  = train_heart_rf()

    return knn_acc, rf_acc


def predict_diabetes(data: dict):
    knn    = pickle.load(open('artifacts/knn_model.pkl',  'rb'))
    scaler = pickle.load(open('artifacts/knn_scaler.pkl', 'rb'))

    features = [[
        data['pregnancies'],
        data['glucose'],
        data['bp'],
        data['skin'],
        data['insulin'],
        data['bmi'],
        data['dpf'],
        data['age'],
    ]]

    features_sc = scaler.transform(features)
    pred = int(knn.predict(features_sc)[0])
    prob = round(float(knn.predict_proba(features_sc)[0][1]) * 100, 1)

    return {'prediction': pred, 'probability': prob}


def predict_heart(data: dict):
    rf = pickle.load(open('artifacts/rf_model.pkl', 'rb'))

    features = [[
        data['age'],
        data['sex'],
        data['cp'],
        data['trestbps'],
        data['chol'],
        data['fbs'],
        data['restecg'],
        data['thalach'],
        data['exang'],
        data['oldpeak'],
        data['slope'],
        data['ca'],
        data['thal'],
    ]]

    pred = int(rf.predict(features)[0])
    prob = round(float(rf.predict_proba(features)[0][1]) * 100, 1)

    return {'prediction': pred, 'probability': prob}