from flask import Flask, request, jsonify
from flask_cors import CORS
from model import train_models, predict_diabetes, predict_heart

app = Flask(__name__)
CORS(app)

USERS = {}
knn_accuracy, rf_accuracy = None, None

def init_models():
    global knn_accuracy, rf_accuracy
    print("Training models...")
    knn_accuracy, rf_accuracy = train_models()
    print(f"KNN (Diabetes) Accuracy: {knn_accuracy}%")
    print(f"RF  (Heart)    Accuracy: {rf_accuracy}%")

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    if username in USERS:
        return jsonify({'error': 'User already exists'}), 400
    USERS[username] = password
    return jsonify({'message': 'Registered successfully'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    if USERS.get(username) == password:
        return jsonify({'message': 'Login successful', 'username': username})
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/accuracy', methods=['GET'])
def accuracy():
    return jsonify({'knn': knn_accuracy, 'rf': rf_accuracy})

@app.route('/api/predict/diabetes', methods=['POST'])
def diabetes_route():
    data = request.json
    try:
        result = predict_diabetes({
            'pregnancies': float(data['pregnancies']),
            'glucose':     float(data['glucose']),
            'bp':          float(data['bp']),
            'skin':        float(data['skin']),
            'insulin':     float(data['insulin']),
            'bmi':         float(data['bmi']),
            'dpf':         float(data['dpf']),
            'age':         float(data['age']),
        })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/predict/heart', methods=['POST'])
def heart_route():
    data = request.json
    try:
        result = predict_heart({
            'age':      float(data['age']),
            'sex':      float(data['sex']),
            'cp':       float(data['cp']),
            'trestbps': float(data['trestbps']),
            'chol':     float(data['chol']),
            'fbs':      float(data['fbs']),
            'restecg':  0.0,          # ← hardcoded default
            'thalach':  float(data['thalach']),
            'exang':    float(data['exang']),
            'oldpeak':  float(data['oldpeak']),
            'slope':    1.0,          # ← hardcoded default
            'ca':       0.0,          # ← hardcoded default
            'thal':     2.0,          # ← hardcoded default
        })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    init_models()
    app.run(debug=False, port=5050)