from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
from prophet import Prophet
from sklearn.linear_model import LinearRegression
import numpy as np
from datetime import datetime, timedelta

app = FastAPI(title="UMKM Forecasting Service")

class SalesData(BaseModel):
    date: str
    quantity: float

class ForecastRequest(BaseModel):
    product_id: str
    sales_history: List[SalesData]

class ForecastResponse(BaseModel):
    predicted_quantity: float
    confidence_score: float
    model_used: str
    trend: str
    forecast_date: str

def calculate_moving_average(sales: List[float], window: int = 3) -> float:
    if len(sales) < window:
        return sum(sales) / len(sales)
    return sum(sales[-window:]) / window

def calculate_linear_regression(sales: List[float]) -> tuple[float, str]:
    if len(sales) < 2:
        return sales[-1] if sales else 0, "stable"
    
    X = np.array(range(len(sales))).reshape(-1, 1)
    y = np.array(sales)
    
    model = LinearRegression()
    model.fit(X, y)
    
    next_pred = model.predict([[len(sales)]])[0]
    slope = model.coef_[0]
    trend = "increasing" if slope > 0.1 else "decreasing" if slope < -0.1 else "stable"
    
    return float(next_pred), trend

def calculate_confidence(sales: List[float]) -> float:
    if len(sales) < 3:
        return 0.6
    
    std = np.std(sales)
    mean = np.mean(sales)
    cv = std / mean if mean > 0 else 1
    
    confidence = max(0.5, min(0.95, 1.0 - cv * 0.3))
    return round(confidence, 2)

@app.post("/forecast/generate", response_model=ForecastResponse)
async def generate_forecast(request: ForecastRequest):
    if len(request.sales_history) < 5:
        raise HTTPException(status_code=400, detail="Insufficient sales data")
    
    sales_values = [s.quantity for s in request.sales_history]
    _, trend = calculate_linear_regression(sales_values)
    confidence_score = calculate_confidence(sales_values)

    # Try Prophet first, fall back to statistical methods
    predicted_quantity = None
    model_used = "prophet"

    try:
        df = pd.DataFrame([
            {"ds": pd.to_datetime(s.date), "y": s.quantity}
            for s in request.sales_history
        ])
        
        model = Prophet(
            yearly_seasonality=False,
            weekly_seasonality=True,
            daily_seasonality=False,
            changepoint_prior_scale=0.05
        )
        model.fit(df)
        
        future = model.make_future_dataframe(periods=7, freq='D')
        forecast = model.predict(future)
        predicted_quantity = float(forecast.iloc[-1]['yhat'])
        
    except Exception as e:
        print(f"[WARN] Prophet failed, falling back to statistical methods: {e}")
        predicted_quantity = None

    # Fallback: linear regression + moving average ensemble
    if predicted_quantity is None:
        lr_pred, _ = calculate_linear_regression(sales_values)
        ma_pred = calculate_moving_average(sales_values, window=min(3, len(sales_values)))
        predicted_quantity = (lr_pred + ma_pred) / 2
        model_used = "linear_regression"
        confidence_score = max(0.5, confidence_score - 0.05)

    # Ensure predicted quantity is non-negative
    predicted_quantity = max(0, predicted_quantity)

    return ForecastResponse(
        predicted_quantity=round(predicted_quantity, 2),
        confidence_score=confidence_score,
        model_used=model_used,
        trend=trend,
        forecast_date=datetime.now().isoformat()
    )

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "forecasting"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
