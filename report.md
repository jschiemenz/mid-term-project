# Topography & Connectivity: Data Centers vs. Natural Resources: AI Datacenters and correlation to waterbodies

## 1. Context & Justification

AI, while beeing a mainly digital phenomenon with different AI agents still depend on their physical infrastructure (AI datacenters) behind them to work. These datacenters do not only use land, but also consume power and have an environmental impact. One of the impacts is on water - eg through evaporative cooling (Barnett-Itzhaki 2026, p. 1), which thereby makes it important to look at the correlation between waterbodies and AI datacenters. It still is difficult to accurately asses an AI datacenter's carbon footprint due to the lack of accurate distinction between AI and non AI datacenters (de Vries-Gao 2025, p. 1), in detail, the waterfootprint of a AI (datacenter) is even harder to calculate due to the difference between direct and indirect (e.g. through energy consumption) usage (de Vries-Gao 2025, p. 5). Barnett-Itzhaki (2026, p. 5) states, that water-efficient AI infrastructure is possbile, but only through strict governance frameworks which create (among other things) accountability and societal awareness about this topic.

## 2. Data Provenance
The project uses two main data sources. OpenStreetMap (OSM) as the geographical basemap and the Epoch AI Data Centers 
dataset (version from the 10th November 2026) which contains AI data centers worldwide. 
OpenStreetMap provides geographical information such as roads, cities and other map features. Its data is licensed under the Open Database License (ODbL), which requires appropriate attribution to OpenStreetMap contributors. The Epoch AI dataset is available unter the Creative Commons Attribution [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.en) license:
```Epoch AI, ‘AI data centers’. Published online at epoch.ai. Retrieved from ‘https://epoch.ai/data/ai-data-centers’```. It contains information about AI 
data centers, including their adresses, operators and their power and energy consumption. Epoch AI compiles this 
information using public documents, company announcements and satellite imagery. The Epoch AI data was integrated into the project using GeoJSON format. To achieve this format, the raw data first had to be converted in a 3-step process:
- striping the raw csv file to the relevant atributes and adding columns for coordinates
- geocoding the available adresses
- converting the geocoded csv dataset to GeoJSON
  
This provides point-based spatial resolution rather than detailed building boundaries. 
The GeoJSON FeatureCollection was used to structure and integrate the coordinated and associated attributes into the map, 
while OpenStreetMap served as the basemap for geographical reference. The original data sourced are acknowledged to 
ensure transparency and traceability.

## 3. Data Shadows + Ethics
Although digital conncetuvuty is often perceived as an inmaterial service, its operation depends on physical infrastructura and natural resources. data cebters rquiere signiifcant amounts of energy and water for computing and cooling, creating environmental pressures that are not always visible in digital networks or geographical representations. Their expansion can also increase competition for local resources and place additional demands on electricity grids and land use.
From an ethical perspective, these impacts raise questions about environmental justice, transparency and corporate responsibility. The benefits of digital technologies are widely distributed, while their environmental costs may be concentrated in the territories where data centers operate. Therefore, understanding their geographical distribution is essential to identifying potential inequalities and conflicts between technological development and natural resource availability.

## 4. Tech Post Mortem
During the project some difficulties appeared especially when it came to collection and processing of data. Finding an adequate data set for AI data centers all over the world proved to be difficult, since the licensing for the use of these data was limited. Ultimately, this led us to choosing data from the US, since we could find an appropriate data set for this part of the world. However, also implementing this data set into our workflow did not work satisfactory as including data collection via api not work due to user agreement and terms restrictions. This meant for us changing our data implementation approach to using nominatim osm and filling in missing data manually. Hence, our POIs are a rather small number. 
Secondly, loading data for our main water bodies in our AOI caused some processing issues, since our first approach, which was loading our data from OSM into our project did not work out. Only small parts of water bodies were displayed. We solved this problem by using a dataset from ArcGIS Hub for our main lakes and reservoirs, which firstly had to be filtered after our distance and magnitude parameters and data from ArcGIS REST Service Directory for the rivers, which could be done directly via the URL. This however means, that an internet connection has to be ensured. This could be a problem when trying to visualize our webmap without internet connection.  

## Bibliography
de Vries-Gao, A. (2025): The carbon and water footprints of data centers and what this could mean for artificial intelligence. In: Perspectives 7, 1, https://doi.org/10.1016/j.patter.2025.101430.

Barnett-Itzhak, Z. (2026): The water footprint of artificial intelligence: Emerging solutions and
governance imperatives. In: Water Research 299, https://doi.org/10.1016/j.watres.2026.125866.