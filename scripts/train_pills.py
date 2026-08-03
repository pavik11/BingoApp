"""Offline prototype trainer for the two configured medication classes.

This is intentionally not called by the website. Train only on caregiver-approved
photos, then expose a reviewed model through a secured service. A classifier should
return an assistive suggestion, never permission to take medication.
"""
from pathlib import Path
import argparse
import cv2
import joblib
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

def feature_vector(path: Path) -> np.ndarray:
    image = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise ValueError(f"Could not read {path}")
    image = cv2.resize(image, (64, 64), interpolation=cv2.INTER_AREA)
    return (image.astype(np.float32) / 255.0).reshape(-1)

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default="training/pills")
    parser.add_argument("--output", default="models/pill_matcher.joblib")
    args = parser.parse_args()
    root = Path(args.data)
    rows, labels = [], []
    for class_dir in sorted(p for p in root.iterdir() if p.is_dir()):
        for image_path in sorted(p for p in class_dir.iterdir() if p.suffix.lower() in IMAGE_EXTENSIONS):
            rows.append(feature_vector(image_path))
            labels.append(class_dir.name)
    if len(set(labels)) < 2 or len(rows) < 6:
        raise SystemExit("Add at least 3 approved photos to each of the two pill folders before training.")
    model = make_pipeline(StandardScaler(), SVC(probability=True, class_weight="balanced"))
    model.fit(np.stack(rows), labels)
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, output)
    print(f"Saved {output} with classes: {', '.join(sorted(set(labels)))}")

if __name__ == "__main__":
    main()
