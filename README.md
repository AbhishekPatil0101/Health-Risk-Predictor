 Health Risk Predictor

An AI-powered Health Risk Predictor that estimates the likelihood of **Diabetes** and **Heart Disease** using Machine Learning algorithms. The application provides a user-friendly web interface where users can enter their health parameters and receive instant predictions along with risk analysis.


 Features

-  Predicts **Diabetes Risk**
-  Predicts **Heart Disease Risk**
-  Machine Learning-based prediction models
-  Responsive React.js frontend
-  Flask REST API backend
-  Pre-trained ML models for fast predictions
-  Simple and intuitive user interface


Tech Stack

Frontend
- React.js
- HTML5
- CSS3
- JavaScript

Backend
- Python
- Flask
- Flask-CORS

Machine Learning
- Scikit-learn
- Random Forest Classifier
- K-Nearest Neighbors (KNN)
- Pandas
- NumPy


Project Structure

```
Health-Risk-Predictor/
│
├── backend/
│   ├── app.py
│   ├── model.py
│   ├── requirements.txt
│   ├── artifacts/
│   ├── diabetes.csv
│   └── heart.csv
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```


Installation

1. Clone the Repository

```bash
git clone https://github.com/AbhishekPatil0101/Health-Risk-Predictor.git
cd Health-Risk-Predictor
```



2. Backend Setup

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

python app.py
```

Backend will run on:

```
http://127.0.0.1:5000
```



### 3. Frontend Setup

Open another terminal.

```bash
cd frontend

npm install

npm start
```

Frontend will run on:

```
http://localhost:3000
```



Machine Learning Models

The project uses multiple machine learning algorithms:

- Random Forest Classifier
- K-Nearest Neighbors (KNN)

These models are trained using publicly available healthcare datasets to predict disease risk based on patient health parameters.



Example:

```
screenshots/
│
├── home.png
├── login.png
├── dashboard.png
├── prediction.png
└── result.png
```

---

 Future Enhancements

- User Authentication
- Prediction History
- PDF Report Generation
- Doctor Recommendation System
- Additional Disease Prediction Models
- Cloud Deployment

---

 Author

**Abhishek Patil**

GitHub: https://github.com/AbhishekPatil0101

---

## 📄 License

This project is intended for educational and research purposes.
