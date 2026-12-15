import csv
from pathlib import Path
import json

features=[]
usaonly =[]
usaadronly=[]

# reading the geocoded csv file into a dictionary
with open("./data/geocoded-filled.csv","r", encoding="utf-8") as filereader:
    rows = list(csv.DictReader(filereader))
    print(str(len(rows))+ " items in file")
    
# copying only US entries to a new empty list
    for row in rows:
        if (row.get("Country") or "").strip() =="United States":
            usaonly.append(row)

    print("cleaned for USA only, items left: "+str(len(usaonly)))

# copying only those entries in a ned list that do not contain the default coordinates for the whole US continent but an actuall adress
    for row in usaonly:
        if not (row.get("lat") or "").strip() == str(39.7837304):
            usaadronly.append(row)
    
    print("filtered for only USA with adresses (minus 8 entries according to manual fill in after geocoding): "+ str(len(usaadronly)))
    print("creating json:")
    
#creating the geojson featurelist
    for row in usaadronly:
        long = float(row["long"])
        lat = float(row["lat"])

# adding every item to properties except coordinates
        properties = {}
        for name,value in row.items():
            if name not in {"long","lat"}:
                properties[name]=value
# seting up the feature "syntax"
        feature = {
            "type": "Feature",
            "geometry": {
            "type": "Point",
            "coordinates": [long,lat] # coordinates get placed here through the variable that stored it
            },
            "properties": properties # appends all items that are part of the above specified dictionary
        }
        features.append(feature)
        print(str(len(features))+"items created")

# creating the feature collection
featurecollection = {
    "type": "FeatureCollection",
    "features": features}
# writing the feature collection to the final geojson file
with open("./data/locations-featurelist.geojson", mode='w', encoding='utf-8') as jsonfile:
    json.dump(featurecollection, jsonfile, indent=4)
    print("IMPORTANT: geojson file created successfully")


# coderesources used:
# https://www.geeksforgeeks.org/python/convert-csv-to-json-using-python/
# https://www.w3schools.com/python/python_json.asp