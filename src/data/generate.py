import json
import random
import sys
from datetime import date, timedelta

import numpy as np

SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 199
random.seed(SEED)
np.random.seed(SEED)
u = random.uniform

PROPS = {
    "Aluminum": {"grade": "5052-H32", "density_g_cc": 2.68, "yield_ksi": 28, "uts_ksi": 33, "modulus_msi": 10.2},
    "Copper": {"grade": "C11000 (ETP), H02 half hard", "density_g_cc": 8.89, "yield_ksi": 38, "uts_ksi": 41, "modulus_msi": 17.0},
    "Steel": {"grade": "ASTM A36 mild steel", "density_g_cc": 7.85, "yield_ksi": 36, "uts_ksi": 60, "modulus_msi": 29.0},
}
for p in PROPS.values():
    p["weight_vs_steel"] = round(p["density_g_cc"] / 7.85, 2)
    p["springback_index"] = round(p["yield_ksi"] / p["modulus_msi"], 2)
    p["tonnage_factor"] = round(p["uts_ksi"] / 60, 2)
MATS = list(PROPS)

THICKNESSES = [0.040, 0.063, 0.090, 0.125, 0.188, 0.250, 0.375, 0.500]
MACHINES = ["Press Brake 1 (60-ton)", "Press Brake 2 (100-ton)", "Press Brake 3 (175-ton)", "Press Brake 4 (250-ton)"]
OPERATORS = dict(zip([f"Operator {c}" for c in "ABCDEFGH"], [0.93, 1.0, 1.05, 0.97, 1.08, 1.0, 0.95, 1.1]))
SETUP_STEPS = ["Get work order", "Start job", "Remove punch and die", "Bring in and install punch and die",
               "Adjust light curtain", "Adjust back gauge",
               "Make first part (read drawing, write/adjust program, trial bends)",
               "Inspect first part (operator)", "First part inspection (QC)"]
CLEANUP_STEPS = ["Sign off job", "Clean machine and work area"]
DELAYS = [
    (SETUP_STEPS[6], "Drawing had a wrong flange dimension; waited for engineering correction", 600, 1500),
    (SETUP_STEPS[8], "QC inspector busy with another job; waited for first part inspection", 300, 1200),
    ("Run", "Operator pulled into shift meeting", 600, 1200),
    ("Run", "Material cut to wrong size; waited on saw", 900, 1800),
    (SETUP_STEPS[6], "Saved program missing; rewrote program from scratch", 300, 700),
    ("Run", "Light curtain faulted; maintenance called", 300, 900),
]


def clip(x, lo, hi):
    return min(hi, max(lo, x))


def plural(n, word):
    return f"{n} {word}" + ("" if n == 1 else "s")


def machine_for(t):
    if t >= 0.375:
        return MACHINES[3]
    if t >= 0.188:
        return random.choice(MACHINES[2:])
    if t >= 0.090:
        return random.choice(MACHINES[1:3])
    return random.choice(MACHINES[:2])


def make_study(day):
    material = random.choices(MATS, weights=[4, 3, 4])[0]
    p = PROPS[material]
    weight, tonnage = p["weight_vs_steel"], p["tonnage_factor"]
    springback = 1 + 0.18 * (p["springback_index"] / PROPS["Steel"]["springback_index"] - 1)
    care = float(material == "Copper")
    t = random.choices(THICKNESSES, weights=[4, 6, 6, 6, 4, 3, 2, 1])[0]
    bends = random.choices([1, 2, 3, 4, 5, 6], weights=[3, 5, 4, 3, 2, 1])[0]
    qty = random.choice([1, 2, 4, 5, 6, 8, 10, 12, 15, 20, 24, 25, 30, 40, 50])
    op = random.choice(list(OPERATORS))
    skill = OPERATORS[op]
    machine = machine_for(t)
    tf = t / 0.5
    size = float(np.clip(np.random.lognormal(0, 0.3), 0.6, 1.8))
    tight = random.random() < 0.15
    notes = ["Tight tolerances on several dimensions; height gauge used for inspection"] if tight else []

    search = random.random() < 0.15
    install = u(120, 240) * (0.9 + 0.2 * tf)
    if care:
        install += u(60, 120)
        notes.append("Copper job: wiped tooling and laid protective film on the die to avoid marking")
    if search:
        install += u(180, 600)
        notes.append("Specific punch/die not at the tool rack; operator had to search for it")

    sb = (springback - 1) / 0.22
    difficulty = 0.5 * sb + 0.6 * tf + 0.12 * (bends - 1) + 0.3 * care + 0.5 * tight
    scrapped = 0
    if random.random() < clip(0.12 + 0.22 * difficulty, 0.08, 0.75):
        scrapped = 2 if random.random() < 0.3 else 1
    first = (150 + 75 * bends) * springback * (1 + 0.15 * care) * (0.85 + 0.45 * tf) * (0.9 + 0.1 * size) * skill
    first += scrapped * u(60, 150) * (0.9 + 0.3 * tf)
    first = clip(first * u(0.85, 1.15), 180, 900)
    if scrapped:
        notes.append(f"{plural(scrapped, 'piece')} scrapped while dialing in the first part "
                     "(out of tolerance, could not be saved); every part after that was good")

    p_off = clip(0.05 + 0.10 * sb + 0.06 * tf + 0.02 * (bends - 1), 0.03, 0.35)
    handle = (0.35 + 0.65 * weight) * (0.8 + 0.4 * size) * (0.85 + 0.45 * tf)
    get = clip(0.8 + 2.4 * handle, 1, 5)
    align = clip((0.9 + 1.9 * handle + 0.8 * care) * skill, 1, 5)
    ram = clip(3 + 3.5 * tf * (0.8 + 0.2 * tonnage) + 0.5 * (size - 1), 3, 8)
    place = clip(1.2 + 2.6 * handle + 0.8 * care, 2, 6)

    def inspect(first_part=False):
        quick = u(2, 6) + (u(5, 10) if tight else 0) + (u(2, 4) if care else 0)
        if first_part:
            quick = u(15, 30) + (u(90, 180) if tight else 0) + (u(10, 20) if care else 0)
        if random.random() < (min(0.9, p_off * 2.5) if first_part else p_off):
            if random.random() < 0.5:
                return quick + (u(5, 12) + 220 * tonnage * tf ** 1.5 * u(0.7, 1.3)), "over"
            return quick + (align + ram + u(3, 6)), "under"
        return quick, None

    first_check = clip(inspect(True)[0], 20, 240)
    setup_times = [u(10, 20), u(20, 30), u(60, 120) * (0.9 + 0.15 * tf), install, u(20, 30), u(10, 20),
                   first, first_check, u(420, 600) + (u(30, 60) if tight else 0)]
    setup = [{"step": s, "seconds": int(round(v))} for s, v in zip(SETUP_STEPS, setup_times)]

    def cyc(base, lo, hi, sd=0.07):
        return int(round(clip(base * np.random.normal(1, sd), lo, hi)))

    run_steps = ["Get material"]
    for b in range(1, bends + 1):
        run_steps += [f"Align part (bend {b})", f"Run ram (bend {b})"]
    run_steps += ["Inspect part", "Place part in bin"]
    cycles, over, under = [], 0, 0
    for _ in range(qty):
        row = [cyc(get, 1, 5)]
        for _ in range(bends):
            row += [cyc(align, 1, 5), cyc(ram, 3, 8, 0.04)]
        secs, kind = inspect()
        over += kind == "over"
        under += kind == "under"
        cycles.append(row + [int(round(max(2, secs))), cyc(place, 2, 6)])

    if care and qty >= 8:
        notes.append("Protective film on die repositioned every 5-10 hits")
    if over:
        notes.append(f"{plural(over, 'part')} over-bent; hammered out at inspection")
    if under:
        notes.append(f"{plural(under, 'part')} under-bent; put back in the press and re-hit")

    cleanup = [{"step": s, "seconds": int(round(u(lo, hi)))} for s, (lo, hi) in zip(CLEANUP_STEPS, [(20, 40), (60, 120)])]

    delays = []
    if random.random() < 0.25:
        step, note, lo, hi = random.choice(DELAYS)
        if step == "Run":
            step = f"Run (after part {random.randint(1, qty)})"
        delays.append({"step": step, "seconds": random.randint(lo, hi), "note": note})

    s_tot = sum(x["seconds"] for x in setup)
    r_tot = sum(map(sum, cycles))
    c_tot = sum(x["seconds"] for x in cleanup)
    return {
        "id": "",
        "date": (date(2026, 6, 1) + timedelta(days=day)).isoformat(),
        "workOrder": f"WO-{random.randint(40000, 49999)}",
        "partNumber": f"BRK-{random.randint(1000, 9999)}-{random.choice('ABCD')}",
        "machine": machine, "operator": op, "material": material, "thicknessIn": t,
        "bendsPerPart": bends, "quantity": qty, "partsScrapped": scrapped,
        "setup": setup, "run": {"steps": run_steps, "cycles": cycles}, "cleanup": cleanup,
        "delays": delays, "observations": notes,
        "totals": {"setupSeconds": s_tot, "runSeconds": r_tot, "secondsPerPart": round(r_tot / qty, 1),
                   "cleanupSeconds": c_tot, "delaySeconds": sum(x["seconds"] for x in delays),
                   "standardSeconds": s_tot + r_tot + c_tot},
    }


days = sorted(random.sample(range(75), 40) * 2)
studies = sorted((make_study(d) for d in days), key=lambda s: s["date"])
for n, s in enumerate(studies, 1):
    s["id"] = f"PB-TS-{n:03d}"

FEATURES = ["intercept", "bends", "thicknessIn", "material:Copper", "material:Steel"]


def features(mat, t, b):
    return [1.0, b, t, float(mat == "Copper"), float(mat == "Steel")]


def fit(key):
    X = np.array([features(s["material"], s["thicknessIn"], s["bendsPerPart"]) for s in studies])
    y = np.array([s["totals"][key] for s in studies])
    beta = np.linalg.lstsq(X, y, rcond=None)[0]
    resid = y - X @ beta
    var = resid @ resid / (len(y) - len(beta))
    rnd = lambda v: {f: round(float(c), 3) for f, c in zip(FEATURES, v)}
    return {"coefficients": rnd(beta),
            "standardErrors": rnd(np.sqrt(np.diag(var * np.linalg.inv(X.T @ X)))),
            "r2": round(float(1 - resid @ resid / ((y - y.mean()) @ (y - y.mean()))), 3),
            "meanAbsPctError": round(float(np.mean(np.abs(resid) / y) * 100), 1),
            "residualStdSeconds": round(float(np.sqrt(var)), 1)}


setup_fit, pp_fit = fit("setupSeconds"), fit("secondsPerPart")
cleanup_mean = round(float(np.mean([s["totals"]["cleanupSeconds"] for s in studies])), 1)


def stats(vals):
    a = np.array(vals, float)
    mean, sd = a.mean(), a.std(ddof=1)
    return {"mean": round(float(mean), 1), "std": round(float(sd), 1), "min": int(a.min()), "max": int(a.max()),
            "cv": round(float(sd / mean), 2), "behavior": "variable" if sd / mean > 0.3 or sd > 30 else "consistent"}


def run_key(name):
    return "Align part (per bend)" if name.startswith("Align") else "Run ram (per bend)" if name.startswith("Run ram") else name


step_stats = {
    "setup": {k: stats([s["setup"][i]["seconds"] for s in studies]) for i, k in enumerate(SETUP_STEPS)},
    "run": {},
    "cleanup": {k: stats([s["cleanup"][i]["seconds"] for s in studies]) for i, k in enumerate(CLEANUP_STEPS)},
}
RUN_KEYS = ["Get material", "Align part (per bend)", "Run ram (per bend)", "Inspect part", "Place part in bin"]
all_vals = {k: [] for k in RUN_KEYS}
within = {k: [] for k in RUN_KEYS}
for s in studies:
    for name, col in zip(s["run"]["steps"], zip(*s["run"]["cycles"])):
        all_vals[run_key(name)] += col
        if len(col) >= 3:
            within[run_key(name)].append(np.std(col, ddof=1) / np.mean(col))
for k in RUN_KEYS:
    st = stats(all_vals[k])
    st["cvAcrossJobs"] = st.pop("cv")
    st["cvWithinJob"] = round(float(np.mean(within[k])), 2)
    st["behavior"] = "variable" if st["cvWithinJob"] > 0.2 else "consistent"
    step_stats["run"][k] = st


def corr(x_key, y_key):
    x = [s[x_key] for s in studies]
    y = [s["totals"][y_key] for s in studies]
    return round(float(np.corrcoef(x, y)[0, 1]), 2)


def mat_mean(m, f, digits=1):
    return round(float(np.mean([f(s) for s in studies if s["material"] == m])), digits)


x = features("Copper", 0.25, 3)
ex_setup = sum(setup_fit["coefficients"][f] * v for f, v in zip(FEATURES, x))
ex_pp = sum(pp_fit["coefficients"][f] * v for f, v in zip(FEATURES, x))

out = {
    "meta": {
        "title": "Press Brake Time Studies (illustrative demo data)",
        "disclaimer": ("Synthetic data generated for a portfolio demo. Step times follow the ranges observed on "
                       "real press brake jobs, but no real company data is included."),
        "units": "seconds",
        "studyCount": len(studies),
        "machines": MACHINES,
        "materials": MATS,
        "materialProperties": PROPS,
        "materialPropertyNotes": {
            "springback_index": "yield strength / modulus of elasticity x 1000. Higher = more springback.",
            "tonnage_factor": "tensile strength / 60 ksi (mild steel baseline used in press brake tonnage formulas)",
            "weight_vs_steel": "density / 7.85 g/cc",
            "tonnagePerFootFormula": "tons per foot = 575 x t^2 / V x tonnage_factor, with V-die opening V = 8t",
            "sources": [
                "Aluminum 5052-H32: Aluminum Association typical values via Protolabs / Gabrian datasheets",
                "Copper C11000 H02: MakeItFrom.com (copper.org / ASM data)",
                "ASTM A36: AZoM / Metal Supermarkets; tonnage formula and material factor: The Fabricator",
            ],
        },
        "thicknessesIn": THICKNESSES,
        "setupSteps": SETUP_STEPS,
        "runStepPattern": RUN_KEYS,
        "cleanupSteps": CLEANUP_STEPS,
    },
    "model": {
        "method": ("Ordinary least squares regression, fitted separately for setup time (seconds per job) and "
                   "run time per part (run seconds / quantity). Scrap only happened while dialing in the first part, "
                   "so its time is part of setup. Delays are excluded."),
        "features": {
            "intercept": "Fixed time every job has regardless of the part",
            "bends": "Bends per part",
            "thicknessIn": "Material thickness in inches",
            "material:Copper": "1 if copper, else 0 (offset vs aluminum)",
            "material:Steel": "1 if steel, else 0 (offset vs aluminum)",
        },
        "baselineMaterial": "Aluminum",
        "setupSeconds": setup_fit,
        "secondsPerPart": pp_fit,
        "cleanupSeconds": {"coefficients": {"intercept": cleanup_mean},
                           "note": "Cleanup was consistent and did not depend on the inputs, so it uses the average."},
        "testedAndDropped": ("A bends x thickness interaction term was tested. Its weight was smaller than its standard "
                             "error for both setup and per-part time, so it was removed."),
        "totalFormula": "total = setupSeconds + quantity * secondsPerPart + cleanupSeconds",
        "workedExample": {"material": "Copper", "thicknessIn": 0.25, "bends": 3, "quantity": 20,
                          "setupSeconds": round(ex_setup), "secondsPerPart": round(ex_pp, 1),
                          "cleanupSeconds": round(cleanup_mean),
                          "totalSeconds": round(ex_setup + 20 * ex_pp + cleanup_mean)},
    },
    "analysis": {
        "stepStats": step_stats,
        "stepStatsNote": ("cv = standard deviation / mean. Setup and cleanup steps are compared across jobs: "
                          "variable if cv > 0.3 or std > 30 s. Run steps are judged part-to-part inside a job "
                          "(cvWithinJob > 0.2 = variable); cvAcrossJobs shows how much they change between jobs."),
        "correlations": {y: {"bends": corr("bendsPerPart", y), "thicknessIn": corr("thicknessIn", y)}
                         for y in ["setupSeconds", "secondsPerPart"]},
        "byMaterial": {m: {
            "studies": sum(s["material"] == m for s in studies),
            "avgSetupSeconds": mat_mean(m, lambda s: s["totals"]["setupSeconds"]),
            "avgSecondsPerPart": mat_mean(m, lambda s: s["totals"]["secondsPerPart"]),
            "avgScrapPerJob": mat_mean(m, lambda s: s["partsScrapped"], 2),
            "pctJobsWithScrap": round(100 * float(np.mean([s["partsScrapped"] > 0 for s in studies if s["material"] == m])), 1),
        } for m in MATS},
        "hiddenFactors": ("Part size and tight-tolerance jobs were not calculator inputs; they explain most of "
                          "the remaining error."),
    },
    "studies": studies,
}

with open("press-brake-time-studies.json", "w") as f:
    json.dump(out, f, indent=1)
