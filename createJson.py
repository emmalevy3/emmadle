import argparse
import csv
import json
import random
import re
import os
from dotenv import load_dotenv
from requests import session
import requests
from datetime import date, timedelta

# Which date to show players. Use "Watched Date" to show when you watched it.
DATE_COLUMN = "Watched Date"

# Skip reviews that give away their own rating: "4/5", "3 stars", star glyphs
LEAK = re.compile(r"[★½]|\b\d(\.\d)?\s*(/|out of)\s*(5|10)\b|\b\d+\s*stars?\b", re.I)

session = session()
load_dotenv()
apiKey = os.environ.get('API_Key_TMDB')

def load_reviews(path, min_chars):
    reviewID = 0
    posterPath = ""
    reviews = []
    with open(path, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            text = (row.get("Review") or "").strip()
            rating = (row.get("Rating") or "").strip()
            req = requests.Request("GET","https://api.themoviedb.org/3/search/movie",params={"query": row["Name"].strip(), "year": row["Year"].strip(), "api_key": apiKey})
            prepped = session.prepare_request(req)
            response = session.send(prepped, timeout=30)
            if response.status_code == 200:
                tmbdData = response.json()
                if tmbdData["total_results"] > 0:
                    posterPath = tmbdData["results"][0]["backdrop_path"]
                else:
                    print("No results found for " + row["Name"].strip() + " - " + row["Year"].strip())
            else:
                print("Fail for " + row["Name"].strip() + " - " + row["Year"].strip())
                break
            if not rating or len(text) < min_chars or LEAK.search(text):
                continue
            reviews.append({
                "reviewID": reviewID,
                "title": row["Name"].strip(),
                "year": row["Year"].strip(),
                "date": row[DATE_COLUMN].strip(),
                "rewatch": (row.get("Rewatch") or "").strip().lower() == "yes",
                "rating": float(rating),
                "review": text,
                "posterPath": posterPath,
            })
            reviewID += 1
    return reviews

def main():
    p = argparse.ArgumentParser()
    p.add_argument("csv", help="path to reviews.csv from your Letterboxd export")
    p.add_argument("--start", default=date.today().isoformat(), help="first puzzle date, YYYY-MM-DD")
    p.add_argument("--days", type=int, default=365, help="max number of daily puzzles")
    p.add_argument("--min-chars", type=int, default=5, help="skip reviews shorter than this")
    p.add_argument("--seed", type=int, default=3355, help="change for a different shuffle")
    p.add_argument("--append", metavar="PUZZLES_JSON",
                   help="existing puzzles.json: keep it as is, add new days after its last day")
    args = p.parse_args()

    reviews = load_reviews(args.csv, args.min_chars)
    with open("reviews.json", "w", encoding="utf-8") as f:
        json.dump(reviews, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main()
