import json, random
from datetime import datetime, timedelta
reviews = json.load(open("reviews.json", encoding="utf-8"))
#numDays = len(reviews) // 6

roundsPerDay = 5

# Shuffle the Reviews
random.seed(335)
result = random.shuffle(reviews)

# Make Pairs
pairArray = []
while len(reviews) > 0:
    currentReview = reviews.pop(0)
    for x, review in enumerate(reviews):
        if review["rating"] != currentReview["rating"]:
            pairedReview = reviews.pop(x)
            pairArray.append((currentReview,pairedReview))
            break
#for a, b in pairArray:
#    print(str(a["reviewID"]) + " " + str(b["reviewID"]))

# Split Pairs
dayArray = []
while len(pairArray) >= roundsPerDay:
    dayArray.append([pairArray.pop(0) for i in range(roundsPerDay)])
#for a, b, c in dayArray:
#    print(str(a[0]["reviewID"]) + " " + str(a[1]["reviewID"]) + " " + str(b[0]["reviewID"]) + " " + str(b[1]["reviewID"]) + " " + str(c[0]["reviewID"]) + " " + str(c[1]["reviewID"]))
# Assign Days
dateArray = []
startDate = datetime(2026,11,28)
for x in range(len(dayArray)):
    dateArray.append(str(startDate + timedelta(days=x)).split()[0])
    #print(str(startDate + timedelta(days=x)).split()[0])

# Save as JSON
data = []
for date, day in zip(dateArray,dayArray):
    data.append({
        "puzzleDate":date,
        "rounds": [{"a":pair[0], "b":pair[1]} for pair in day]
    })

# print(json.dumps(data, indent=2))

with open("game/gameData.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=True, indent=2)