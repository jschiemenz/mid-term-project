import csv
from pathlib import Path
print("cwd currently is:", Path.cwd())

# storing filelocations in a variable
appended_csv = "./data/locations.csv"
datafile ='./data/data_centers-sorted.csv'


#opening the  raw locations file to read
with open(datafile, newline='',encoding="utf-8") as readfile:
    filereader = csv.reader(readfile,delimiter=";")
    
    rows = list(filereader)
    for row in rows:
        print(row)
    print ("Now on to editing!!!!!!!!!!!!!---------------------------------------------")
    
    updated_rows = []
# looping through each row to extend the csv with lat/long fields
    for i, row in enumerate(rows):
        new_row = list(row)
        if i == 0:
            new_row.extend(["lat", "long"])
        else:
            new_row.extend(["", ""])
        updated_rows.append(new_row)
        
# writing the updated dataset to a new file
with open(appended_csv,"w", newline='',encoding="utf-8") as locationfile:
    locations = csv.writer(locationfile,delimiter=";")
    locations.writerows(updated_rows)    

# printing the updated dataset to ensure everything is appended
    for item in updated_rows: 
            print(item) 
    
    print ("Finally Done")
    
    
# Code snippets from https://www.codecademy.com/article/python-csv-file were used.
