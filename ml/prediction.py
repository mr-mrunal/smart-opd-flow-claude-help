"""Smart OPD Flow - patient inflow forecasting (mock history -> RandomForest).
Run:  pip install scikit-learn numpy   (optional; falls back to a lookup profile)
      python ml/prediction.py [recent_multiplier]
Prints JSON: predicted hourly arrivals + peak hour per department for today."""
import json, random, sys, datetime

DEPTS = {"Medicine": 55, "Orthopedics": 30, "ENT": 22}  # avg daily patients (synthetic)
HOURS = list(range(8, 17))

def synth_history(n=3000, seed=42):
    """Fake historical log: Mondays busier, mid-morning peak, quiet Sundays."""
    rnd, rows = random.Random(seed), []
    for i, (dept, base) in enumerate(DEPTS.items()):
        for _ in range(n):
            dow, hour = rnd.randrange(7), rnd.choice(HOURS)
            mean = base / 9 * (1.5 if dow == 0 else 1) * (0.4 if dow == 6 else 1) * (1.8 if 9 <= hour <= 11 else 0.7)
            rows.append(([dow, hour, i], max(0.0, rnd.gauss(mean, mean * 0.15))))
    return rows

def build_predictor():
    rows = synth_history()
    try:
        from sklearn.ensemble import RandomForestRegressor
        X, y = [r[0] for r in rows], [r[1] for r in rows]
        model = RandomForestRegressor(n_estimators=60, random_state=0).fit(X, y)
        return lambda dow, hour, d: float(model.predict([[dow, hour, d]])[0])
    except ImportError:  # algorithmic fallback: mean per (dow, hour, dept)
        table = {}
        for f, v in rows: table.setdefault(tuple(f), []).append(v)
        return lambda dow, hour, d: sum(table[(dow, hour, d)]) / len(table[(dow, hour, d)])

def forecast(dow, recent_multiplier=1.0):
    """recent_multiplier: today's live inflow vs normal (e.g. 1.4 = 40% above usual)."""
    predict, out = build_predictor(), {}
    for i, dept in enumerate(DEPTS):
        hourly = {h: round(predict(dow, h, i) * recent_multiplier, 1) for h in HOURS}
        peak = max(hourly, key=hourly.get)
        out[dept] = {"hour": peak, "patients": hourly[peak], "hourly": hourly}
    return out

if __name__ == "__main__":
    mult = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
    dow = (datetime.datetime.now().weekday() + 1) % 7  # 0 = Sunday ... matches training data
    print(json.dumps({"dayOfWeek": dow, "peaks": forecast(dow, mult)}))
