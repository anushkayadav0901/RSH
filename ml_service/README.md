# ML research components — status and reproducibility

The runtime in model.py loads `model/accident_model.joblib` as a Random Forest. Earlier LSTM descriptions in inherited research documents are historical design notes, not the current runtime. Severity uses `severity_model.joblib`; injury research uses `injury_kdes.joblib`. All supplied assets are retained.

## Optional local setup

Python 3.11+ recommended; original dependency versions are not pinned. In this directory:

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

Open localhost:8001/docs or /health. API paths include /predict, /predict/single and /predict/severity. Windows serial bridge example: `python arduino_bridge.py --port COM3 --lat 28.6 --lon 77.2`. The coordinates are synthetic command-line inputs; do not present them as measured GPS. The bridge prints a URL for the app rather than implementing verified dispatch. Check its --help for options and set a local app URL before use.

Training entry points (datasets must be acquired separately):

```powershell
python accident_train.py --sisfall-dir ./data/SisFall
python severity_train.py --sisfall-dir ./data/SisFall
python injury_train.py --sisfall-dir ./data/SisFall
```

## Data and attribution

- [SisFall: Sucerquia et al., Sensors 2017, 17(1), 198](https://doi.org/10.3390/s17010198): human fall/activities-of-daily-living signals, not motorcycle crash field data. Source referenced in training scripts. Obtain data/licence from the authors' distribution.
- [NHTSA CRSS](https://www.nhtsa.gov/crash-data-systems/crash-report-sampling-system): optional speed-related input supported in severity feature engineering; supplied metadata lists SisFall. Do not claim CRSS was used in supplied assets without training evidence.
- [PhysioNet MIMIC-II Waveform](https://physionet.org/content/mimic2wdb/3.0/): referenced in research comments; actual training use is unverified. Access and licensing obligations apply independently.

No datasets, training logs or preserved validation splits are included. The severity metadata reports historical scores, including 1.0 accuracy, but these were not reproduced and must not be promoted as road accident accuracy. Some severity labels are derived from acceleration thresholds, so success on those labels is not clinical validity. Feature units/sample rates differ between source datasets, firmware and frontend; calibration is pending.

Frontend severity calls construct a synthetic window from scalar demo input. Model predictions and injury-risk estimates are research demonstrations, not medical diagnoses. Missing/unloadable models may fall back to rules; inspect /health and response mode. Python syntax checks do not verify model loading or training quality. Only load trusted joblib files because deserialization can execute code.
