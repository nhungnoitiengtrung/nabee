#!/usr/bin/env python3
"""
tools/simulate.py — V1.2 Step A: 100-Day Leitner SRS Progression & Daily Review Load Simulator
Matches js/domain/srs.js (intervals: 10m, 1d, 3d, 7d, 21d, 75d; consecutiveDueRequiredFromBox=3).
"""
import argparse
import random

INTERVALS_DAYS = [0, 1, 3, 7, 21, 75]


def run_simulation(new_per_day=10, accuracy=0.82, days=100, pool_size=1000, seed=42):
    rng = random.Random(seed)
    items = {}
    next_id = 0
    history = []

    for day in range(1, days + 1):
        reviews_today = 0
        for iid, rec in list(items.items()):
            if rec["next_day"] <= day:
                reviews_today += 1
                if rng.random() >= accuracy:
                    rec["box"] = 1
                    rec["streak"] = 0
                    rec["next_day"] = day + 1
                else:
                    if 3 <= rec["box"] < 6:
                        rec["streak"] += 1
                        if rec["streak"] >= 2:
                            rec["box"] += 1
                            rec["streak"] = 0
                    elif rec["box"] < 6:
                        rec["box"] += 1
                        rec["streak"] = 0
                    rec["next_day"] = day + INTERVALS_DAYS[rec["box"] - 1]

        for _ in range(new_per_day):
            if next_id >= pool_size:
                break
            iid = next_id
            next_id += 1
            if rng.random() < accuracy:
                reviews_today += 1
                if rng.random() < accuracy:
                    items[iid] = {"box": 2, "streak": 0, "next_day": day + 1}
                else:
                    items[iid] = {"box": 1, "streak": 0, "next_day": day + 1}
            else:
                items[iid] = {"box": 1, "streak": 0, "next_day": day + 1}

        history.append({
            "day": day,
            "seen": len(items),
            "box2_plus": sum(1 for r in items.values() if r["box"] >= 2),
            "box4_plus": sum(1 for r in items.values() if r["box"] >= 4),
            "reviews": reviews_today,
        })
    return history


def main():
    parser = argparse.ArgumentParser(description="Simulate Nabee Leitner SRS over N days")
    parser.add_argument("--new-per-day", type=int, default=10)
    parser.add_argument("--accuracy", type=float, default=0.82)
    parser.add_argument("--days", type=int, default=100)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    hist = run_simulation(args.new_per_day, args.accuracy, args.days, seed=args.seed)
    checkpoints = {3, 10, 30, 50, 75, 95, args.days}
    print(f"Nabee SRS Simulation ({args.new_per_day} new/day, {int(args.accuracy*100)}% accuracy):")
    print(f"{'Day':>4} | {'Seen':>5} | {'Box>=2':>6} | {'Box>=4':>6} | {'Reviews':>7}")
    for row in hist:
        if row["day"] in checkpoints:
            print(f"{row['day']:>4} | {row['seen']:>5} | {row['box2_plus']:>6} | {row['box4_plus']:>6} | {row['reviews']:>7}")


if __name__ == "__main__":
    main()
