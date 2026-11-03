"""H2: conversion models fitted per stratum and pass (PLAN.md §5.4).

M0 ratio      y = k·x,                     k = Σy / Σx
M1 log-linear log(1+y) = a + b·log(1+x),   least squares on cell-months with x > 0
M2 quantiles  y = Q_y(F_x(x)),             101 quantiles of x and y on cell-months with x > 0

A source that sees nothing (x = 0) can't say where the target saw fire, so converted values
are 0 there. M1 and M2 then carry a mass factor `s` that makes their totals over the overlap
equal the target's, including the fires only the target saw. M0 has that built in.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from almatafi.harmonize.align import LEVELS, MIN_PAIRS, assign_strata

MODELS = ("M0", "M1", "M2")
MIN_POSITIVE = 10  # cell-months with x > 0 needed to fit M1 / M2
N_QUANTILES = 101


def _level_groups(pairs: pd.DataFrame):
    """(daynight, stratum) groups with enough overlap cell-months, at every fallback level."""
    for level in LEVELS:
        df = pairs.assign(stratum=pairs[level])
        size = df.groupby(["daynight", "stratum"])["x"].transform("size")
        yield df[size >= MIN_PAIRS]


def fit(pairs: pd.DataFrame, model: str) -> pd.DataFrame:
    """One row per (daynight, stratum) that could be fitted: model params and n_obs."""
    out = []
    for df in _level_groups(pairs):
        if df.empty:
            continue
        g = df.groupby(["daynight", "stratum"])
        base = pd.DataFrame({"n_obs": g.size(), "sx": g["x"].sum(), "sy": g["y"].sum()})
        if model == "M0":
            p = base[base["sx"] > 0].assign(k=lambda t: t["sy"] / t["sx"])
        else:
            pos = df[df["x"] > 0]
            gp = pos.groupby(["daynight", "stratum"])
            p = base.join(gp.size().rename("n_pos")).fillna({"n_pos": 0})
            p = p[p["n_pos"] >= MIN_POSITIVE]
            if model == "M1":
                lx, ly = np.log1p(pos["x"]), np.log1p(pos["y"])
                s = pd.DataFrame({"lx": lx, "ly": ly, "lxx": lx * lx, "lxy": lx * ly,
                                  "daynight": pos["daynight"], "stratum": pos["stratum"]})
                sums = s.groupby(["daynight", "stratum"]).sum()
                p = p.join(sums)
                n = p["n_pos"]
                den = n * p["lxx"] - p["lx"] ** 2
                p = p[den > 1e-12]
                den = den[den > 1e-12]
                p = p.assign(b=(n * p["lxy"] - p["lx"] * p["ly"]) / den)
                p = p.assign(a=(p["ly"] - p["b"] * p["lx"]) / n)
            else:
                q = np.linspace(0, 1, N_QUANTILES)
                xq, yq = {}, {}
                for key, grp in gp:
                    if key in p.index:
                        xq[key], yq[key] = _quantile_map(grp["x"].to_numpy(), grp["y"].to_numpy(), q)
                p = p.assign(xq=pd.Series(xq), yq=pd.Series(yq))
            # Mass factor: totals over the overlap must match, fires the source missed included.
            pos = df[(df["x"] > 0) & pd.MultiIndex.from_arrays([df["daynight"], df["stratum"]]).isin(p.index)]
            got = pd.Series(predict_raw(p, model, pos), index=pd.MultiIndex.from_arrays(
                [pos["daynight"], pos["stratum"]], names=["daynight", "stratum"])).groupby(level=[0, 1]).sum()
            p = p.join(got.rename("pred_sum"))
            p["s"] = np.where(p["pred_sum"] > 0, p["sy"] / p["pred_sum"], 1.0)
        out.append(p)
    if not out:
        return pd.DataFrame()
    fitted = pd.concat(out)
    return fitted[~fitted.index.duplicated()]


def _quantile_map(x: np.ndarray, y: np.ndarray, q: np.ndarray) -> tuple[list[float], list[float]]:
    xq, yq = np.quantile(x, q), np.quantile(y, q)
    # Equal x quantiles (many cell-months with 1 detection) collapse to one knot at their mean y.
    knots = pd.Series(yq).groupby(xq).mean()
    return [round(float(v), 4) for v in knots.index], [round(float(v), 4) for v in knots.to_numpy()]


def predict_raw(params: pd.DataFrame, model: str, rows: pd.DataFrame) -> np.ndarray:
    """Model output before the mass factor, for rows with `daynight`, `stratum` and `x`."""
    x = rows["x"].to_numpy(dtype=float)
    keys = pd.MultiIndex.from_arrays([rows["daynight"], rows["stratum"]])
    p = params.reindex(keys)
    if model == "M0":
        return p["k"].to_numpy() * x
    if model == "M1":
        out = np.expm1(p["a"].to_numpy() + p["b"].to_numpy() * np.log1p(x))
        return np.where(x > 0, np.maximum(out, 0.0), 0.0)
    out = np.zeros(x.size)
    groups = pd.DataFrame({"d": rows["daynight"].to_numpy(), "s": rows["stratum"].to_numpy()}).groupby(["d", "s"]).indices
    for key, idx in groups.items():
        if key not in params.index:
            continue
        xq, yq = np.asarray(params.at[key, "xq"]), np.asarray(params.at[key, "yq"])
        xi = x[idx]
        # Above the top quantile, keep the top quantile's ratio.
        top = yq[-1] * xi / xq[-1] if xq[-1] > 0 else np.full(xi.size, yq[-1])
        out[idx] = np.where(xi <= 0, 0.0, np.where(xi > xq[-1], top, np.interp(xi, xq, yq)))
    return out


def predict(params: pd.DataFrame, model: str, rows: pd.DataFrame, x_col: str) -> tuple[np.ndarray, pd.Series]:
    """Converted values for rows (with strata columns), and the stratum each row used."""
    available = set(params.index)
    stratum = assign_strata(rows, available)
    ok = stratum.notna().to_numpy()
    out = np.zeros(len(rows))
    if ok.any():
        sub = pd.DataFrame({"daynight": rows["daynight"].to_numpy()[ok], "stratum": stratum.to_numpy()[ok],
                            "x": rows[x_col].to_numpy(dtype=float)[ok]})
        raw = predict_raw(params, model, sub)
        if model != "M0":
            raw = raw * params.reindex(pd.MultiIndex.from_arrays([sub["daynight"], sub["stratum"]]))["s"].to_numpy()
        out[ok] = np.maximum(raw, 0.0)
    return out, stratum


def loyo(pairs: pd.DataFrame, model: str) -> pd.DataFrame:
    """Leave-one-year-out: each year predicted by a model fitted on all the other years."""
    parts = []
    for year in sorted(pairs["year"].unique()):
        train, test = pairs[pairs["year"] != year], pairs[pairs["year"] == year]
        params = fit(train, model)
        pred, stratum = predict(params, model, test, "x") if len(params) else (np.zeros(len(test)), None)
        parts.append(test.assign(pred=pred, stratum_cv=stratum))
    return pd.concat(parts, ignore_index=True)


def scores(y: np.ndarray, pred: np.ndarray) -> dict:
    y, pred = np.asarray(y, float), np.asarray(pred, float)
    if y.size == 0:
        return {"r2": None, "bias": None, "mae": None, "rmse": None, "n": 0}
    ss_tot = ((y - y.mean()) ** 2).sum()
    r2 = 1 - ((y - pred) ** 2).sum() / ss_tot if ss_tot > 0 else None
    return {"r2": None if r2 is None else round(float(r2), 4), "bias": round(float((pred - y).mean()), 4),
            "mae": round(float(np.abs(pred - y).mean()), 4),
            "rmse": round(float(np.sqrt(((pred - y) ** 2).mean())), 4), "n": int(y.size)}
