import csv
from pathlib import Path
print("cwd currently is:", Path.cwd())

appended_csv = "./data/locations.csv"
datafile ='./data/data_centers-sorted.csv'

with open(datafile, newline='') as readfile:
    filereader = csv.reader(readfile,delimiter=";")
    
    rows = list(filereader)
    for row in rows:
        print(row)
    print ("Now on to editing!!!!!!!!!!!!!---------------------------------------------")
    
    updated_rows = []
    for i, row in enumerate(rows):
        new_row = list(row)
        if i == 0:
            new_row.extend(["lat", "long"])
        else:
            new_row.extend(["", ""])
        updated_rows.append(new_row)
        
   
with open(appended_csv,"w", newline='',encoding="utf-8") as locationfile:
    locations = csv.writer(locationfile,delimiter=";")
    locations.writerows(updated_rows)    

    # Display the data with the new column 
    for item in updated_rows: 
            print(item) 
    
    print ("Finally Done")
    
    
# Code snippets from https://www.codecademy.com/article/python-csv-file were used.
