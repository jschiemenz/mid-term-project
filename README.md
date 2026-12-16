# Topography & Connectivity: Data Centers vs. Natural Resources

## 1. Project Overview

**Topography & Connectivity: Data Centers vs. Natural Resources** is an interactive GIS Story Map developed as part of the course *Introduction to GIS and Digital Geographies*.

The project explores the geographical distribution of data centers in the United States and their relationship with natural resources, particularly water availability and energy demand.

Data centers are essential infrastructures for the digital economy, supporting cloud computing, artificial intelligence, data storage, and online services. However, their operation requires substantial amounts of energy and water, creating potential pressures on local natural resources.

Through an interactive map and a narrative-based structure, this project aims to connect digital infrastructure with its geographical and environmental context.The Story Map allows users to explore the locations of data centers, access information about individual facilities, and understand the spatial relationship between digital infrastructure and natural resources.

## 2. Project Objectives

The main objectives of this project are:

- **Map the geographical distribution of data centers:** Identify and visualize the locations of selected data centers across the United States.
- **Explore infrastructure characteristics:** Provide information about individual facilities, including their names, owners, and power capacity.
- **Investigate natural resource availability:** Introduce the geographical context of water availability and other relevant environmental resources.
- **Communicate geographical information:** Present spatial data through an interactive and accessible Story Map.

## 3. Main Features

### 3.1 Interactive Map

The central element of the project is an interactive map that displays the geographical distribution of data centers. In which one, users can navigate the map, zoom in and out, and explore different geographical locations. The map will provide a spatial overview of the infrastructure and allows users to investigate individual data centers.

### 3.2 Data Center Locations and Information

Each data center is represented by a marker on the map. When users click on a marker, a pop-up window displays additional information about the selected facility. It is depending on the available dataset, the information includes:

- Datacenter name.
- Owner and User of the datacenter
- Power consumption and compute power
- Adress of the datacenter

### 3.3 Natural Resources and Water Availability

An important component of the project is the relationship between data centers and natural resources.The Story Map incorporates geographical information related to water availability to provide environmental context for the distribution of digital infrastructure.This perspective is focalized to illustrate why the geographical location of data centers matters beyond connectivity and technological infrastructure.

### 3.4 Map Navigation and Controls

The interactive map includes navigation tools and controls that improve the user experience, which includes:

- Zoom in/out + pan
- Layer controls.
- Map legends to explain the displayed geographical information.

## 4. Technologies and Tools

The project uses web mapping technologies to create an interactive geographical visualization, as we can mentioned: 
### Leaflet.js

Leaflet is the main JavaScript library used to create the interactive map. It allows the visualization of geographical features, the addition of map markers, the creation of pop-up windows, and the integration of different map layers.

### OpenStreetMap

OpenStreetMap provides the geographical basemap used to display geographical context, including roads, cities, and other reference features.

### GeoJSON

GeoJSON is a format for representing geographical data. It allows spatial features to be organized and integrated into web maps, including points, lines, and polygons.

### JavaScript

JavaScript connects the geographical data with the interactive elements of the website. It manages map initialization, data visualization, user interactions, and the communication between different project components.

## 5. Project Structure and File Organization

The project is organized into different files to separate the website structure, visual design, geographical data, map functionality, and storytelling components.This modular organization makes the project easier to understand, maintain, and update.

### 5.1 index.html — Website Structure

The `index.html` file is the main entry point of the project. It defines the general structure of the website and connects all the different components required to display the Story Map.

Its main responsibilities include:

- Defining the HTML document structure.
- Setting the page title and metadata.
- Creating the main sections of the Story Map.
- Defining the containers where the interactive map and other content are displayed.
- Loading the required JavaScript files.

The HTML file provides the framework within which the other components operate. It does not contain the main geographical datasets or the detailed map functionality. Instead, it connects the different files and ensures that they work together.

### 5.2 style.css — Visual Design and Layout

The `style.css` file controls the visual appearance of the Story Map. It defines the design elements that determine how the website looks and how users interact with its content.Its main responsibilities include:

- Defining the overall color palette and visual identity.
- Setting fonts, text sizes, spacing, and margins.
- Organizing the page layout.
- Styling headings, paragraphs, and content sections, map legends, ect.
- Defining the appearance of the interactive map container.

The stylesheet aims should provide a clear, consistent, and accessible interface, in this case the informations is as many important as the way to ilustration. The visual design supports the geographical content without distracting users from the main objective of the project.

### 5.3 GeoJSON — Geographical Data

The `locations-featurelist.geojson` file contains the datasets used by the Story Map.

It separates the geographical information from the map creation and visualization functions. The data includes points representing datacenters in the US through coordinates.
Additional properties are also available for further information on each datacenter:

- Name of the facility.
- H100 equivalent (a value representing the computing power if the server infrastructure)
- Power consumption
- potential Users
- Country (always US)
- Address

The file organizes this information (POIs) representing DCs (Datacenters) in a the GeoJASON featurelist sothat it can be accessed by the other project components. Separating the data from the map functionality makes it easier to update information, add new locations, or modify existing attributes without changing the entire map implementation.

### 5.4 map.js — Interactive Map Creation

The `map.js` file contains the main functionality responsible for creating and managing the interactive map.It uses Leaflet.js to transform the geographical data into an interactive spatial visualization.

Its main responsibilities include:

**1. Map initialization**

Creates the Leaflet map and defines its initial geographical position, zoom level, and viewing area.

**2. Basemap integration**

Adds the geographical basemap, using OpenStreetMap as the main reference layer.

**3. Data integration**

Accesses the geographical datasets defined in `data.js` and prepares them for visualization.

**4. Marker creation**

Creates map markers representing the geographical locations of individual data centers.

**5. Pop-up windows**

Connects each marker with a pop-up containing information about the corresponding data center.When users click on a marker, the associated information becomes visible.

**6. Layer management**

Organizes and manages the different geographical layers displayed on the map, including the relevant environmental information.

**7. Map controls**

Implements map navigation tools and additional controls that allow users to interact with the geographical visualization.Overall, `map.js` is responsible for translating the geographical datasets into an interactive map.

### 5.5 story.js — Story Map Functionality

The `story.js` file connects the geographical visualization with the narrative and interactive structure of the Story Map.While `map.js` focuses on creating and managing the map, `story.js` helps coordinate the relationship between the map and the other website components.

Its responsibilities include:

- Connecting the narrative content with the map functionality and supporting the storytelling experience by linking the content with the spatial visualization.
- Managing interactions between the website sections and the map.
- Coordinating the presentation of geographical information.

This file contributes to the integration of the different project components, allowing users to explore the geographical information as part of a broader narrative.

## 6. How the Different Files Work Together

The project follows a modular structure in which each file has a specific responsibility.

The general workflow is:

1. The browser loads `index.html`, which establishes the website structure.
2. The HTML document loads `style.css` to apply the visual design.
3. The JavaScript files are loaded in the appropriate order.
4. `data.js` provides the geographical datasets.
5. `map.js` uses Leaflet to initialize the map and visualize the available geographical information.
6. Markers, pop-ups, and map layers allow users to explore the data.
7. `story.js` connects the map functionality with the narrative components of the Story Map.

## 7. Data and Sources

The project uses geographical and infrastructure-related information to represent the distribution of data centers and their relationship with natural resources.The datasets are integrated into the project through JavaScript data structures and geographical formats.

- AI Data Centers: https://epoch.ai/data/ai-data-centers
- ArcGIS Hub USA Water Bodies: https://hub.arcgis.com/datasets/9dff3cf646704abd9e74265f02abeb09/explore?location=44.540000%2C-121.532000%2C3
- ArcGIS REST Rivers: https://services-ap1.arcgis.com/cLfNx0c5kE4WH71i/ArcGIS/rest/services/Rivers/FeatureServer/0
- GeoBoundaries US: https://www.geoboundaries.org/simplifiedDownloads?version=nightly&q=USA&level=ADM0&region=Northern+America

## 8. Project Scope and Limitations

This Story Map is an educational GIS project developed to explore the geographical relationship between digital infrastructure and natural resources.The visualizations depend on the availability, accuracy, spatial resolution, and temporal coverage of the underlying datasets.The project provides a geographical perspective on the location of data centers and the natural resources that may be relevant to their operation.

## 9. Conclusion

The project demonstrates how GIS and interactive web mapping can be used to explore the geographical dimensions of digital infrastructure.By combining data center locations, infrastructure characteristics, and information about natural resources, the Story Map highlights the importance of geographical context when studying the expansion of data centers.
Ultimately, the project aims to encourage a more geographical and environmental understanding of the relationship between technological development, infrastructure distribution, and resource availability.

## 10. Authors and Academic Context

**Project:** Topography & Connectivity: Data Centers vs. Natural Resources

**Course:** Introduction to GIS and Digital Geographies

**Institution:** University of Graz

**Project type:** GIS Midterm Project

**Technologies:** HTML, CSS, JavaScript, Leaflet.js, OpenStreetMap, GeoJSON, and Turf.js (where applicable).

**Participants:**
Alan H
Jette S
Magdalena L
Martina S

