import csv
from pathlib import Path
import json

features=[]
usaonly =[]
usaadronly=[]

with open("./data/geocoded-filled.csv","r", encoding="utf-8") as filereader:
    rows = list(csv.DictReader(filereader))
    print(str(len(rows))+ " items in file")
    
    for row in rows:
        if (row.get("Country") or "").strip() =="United States":
            usaonly.append(row)

    print("cleaned for USA only, items left: "+str(len(usaonly)))

    for row in usaonly:
        if not (row.get("lat") or "").strip() == str(39.7837304):
            usaadronly.append(row)
    
    print("filtered for only USA with adresses (minus 8 entries according to manual fill in after geocoding): "+ str(len(usaadronly)))
    print("creating json:")
    for row in usaadronly:
        long = float(row["long"])
        lat = float(row["lat"])

        properties = {}
        for name,value in row.items():
            if name not in {"long","lat"}:
                properties[name]=value

        feature = {
            "type": "Feature",
            "geometry": {
            "type": "Point",
            "coordinates": [long,lat]
            },
            "properties": properties
        }
        features.append(feature)
        print(str(len(features))+"items created")

featurecollection = {
    "type": "FeatureCollection",
    "features": features}


with open("./data/locations-featurelist.geojson", mode='w', encoding='utf-8') as jsonfile:
    json.dump(featurecollection, jsonfile, indent=4)
    print("IMPORTANT: geojson file created successfully")


# coderesources used:
# https://www.geeksforgeeks.org/python/convert-csv-to-json-using-python/
# https://www.w3schools.com/python/python_json.asp