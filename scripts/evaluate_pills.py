from pathlib import Path
import cv2
import joblib
import numpy as np
from sklearn.model_selection import LeaveOneOut, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

root = Path("training/pills")
paths = sorted(p for folder in root.iterdir() if folder.is_dir() for p in folder.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"})
labels = np.array([p.parent.name for p in paths])
features = np.stack([(cv2.resize(cv2.imread(str(p), cv2.IMREAD_GRAYSCALE), (64, 64), interpolation=cv2.INTER_AREA).astype(np.float32) / 255).reshape(-1) for p in paths])

model = joblib.load("models/pill_matcher.joblib")
train_predictions = model.predict(features)
train_accuracy = float(np.mean(train_predictions == labels))

loo_model = make_pipeline(StandardScaler(), SVC(probability=True, class_weight="balanced"))
loo_scores = cross_val_score(loo_model, features, labels, cv=LeaveOneOut())

print(f"Training accuracy: {train_accuracy:.1%} ({int(train_accuracy * len(labels))}/{len(labels)})")
print(f"Leave-one-out accuracy: {loo_scores.mean():.1%} ({int(loo_scores.sum())}/{len(loo_scores)})")
print("Note: this is a tiny, non-independent dataset and is not clinical validation.")
for path, actual, predicted in zip(paths, labels, train_predictions):
    print(f"{path.name}: actual={actual}, predicted={predicted}")
