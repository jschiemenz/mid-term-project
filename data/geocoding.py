import geopy
import csv
from pathlib import Path
import json

from geopy import Nominatim
from geopy.extra.rate_limiter import RateLimiter

geolocator = Nominatim(user_agent="trying to geocode for a miterm project(v1.1)  - tewedix510@gamelug.com")
geocode = RateLimiter(
    geolocator.geocode,
    min_delay_seconds=1.1,
    max_retries=2,
    error_wait_seconds=5.0,
    swallow_exceptions=False,
)

# location = geolocator.geocode("Heinrichstraße 36 8010 Graz Österreich")     # test
# print(location.address,location.longitude,location.latitude)                # test

nocoords = "./data/locations.csv"
geocoded = "/data/locations-gc.json"

header =["name",
        "h100equ",
        "pwrcspt",
        "Owner",
        "Users",
        "Country",
        "Address",
        "lat",
        "long"
        ]

features=[]

# with open(nocoords,"r", encoding="utf-8") as filereader:
#     reader = csv.DictReader(filereader, fieldnames=header,delimiter=";")

#     # use newline='' to avoid adding new CR at end of line
#     with open('./data/temp.csv', 'w', newline='', encoding="utf-8") as fh: 
#         writer = csv.DictWriter(fh, fieldnames=reader.fieldnames)
#         writer.writeheader()
#         header_mapping = next(reader)
#         writer.writerows(reader)

with open("./data/temp.csv", mode="r", newline="", encoding="utf-8") as infile:
    reader = csv.DictReader(infile,)
    fieldnames = reader.fieldnames or []
    rows = list(reader)

for row in rows:
    # existing_lat = (row.get("lat") or "").strip()
    # existing_long = (row.get("long") or "").strip()

    # Skip rows that already have coordinates (handy when re-running after fixes)
    # if existing_lat and existing_long:
    #     continue
    addr = (row.get("Address") or "").strip()
    country = (row.get("Country") or "").strip()
    address = ", ".join(part for part in (addr, country) if part)
    print(address)

    # if not address:
    #     print("Skipping row with empty address")
    #     continue

    loc = geocode(address, timeout=100)
    if loc:
        row["lat"] = str(loc.latitude)
        row["long"] = str(loc.longitude)
        print(row)
    else:
        print(f"Could not geocode: {address!r}")

with open("./data/tempgc.csv", mode="w", newline="", encoding="utf-8") as outfile:
    writer = csv.DictWriter(outfile, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)



# coderesources used:
# https://pypi.org/project/geopy/
# https://stackoverflow.com/questions/431752/python-csv-reader-how-do-i-return-to-the-top-of-the-file
# https://stackoverflow.com/questions/51463449/replace-csv-header-without-deleting-the-other-rows