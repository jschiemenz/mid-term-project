
/*
INTERACTIVE STORY MAP
Data Centers & Natural Resources
Leaflet + Turf.js + OpenStreetMap
*/


// 1. CONFIGURATION

const initialCenter = [39, -98];
const initialZoom = 4;

const usBounds = L.latLngBounds(
    [24.3, -125.0],
    [49.5, -66.5]
);

let map;
let locationLayer;
let buffer1kmLayer;
let buffer5kmLayer;
let buffer10kmLayer;


// 2. LOAD US AREA OF INTEREST (AOI)

async function loadUSBoundary() {

    const response = await fetch(
        "./data/geoBoundaries-USA-ADM1_simplified.geojson"
    );

    if (!response.ok) {
        throw new Error("Could not load US boundary GeoJSON");
    }

    const usGeoJSON = await response.json();

    return usGeoJSON;
}


// 3. LOAD LOCATIONS FROM GEOJSON

async function loadLocations() {

    const response = await fetch(
        "./data/locations-featurelist.geojson"
    );

    if (!response.ok) {
        throw new Error("Could not load locations GeoJSON");
    }

    const locationsGeoJSON = await response.json();

    return locationsGeoJSON;
}


// 4. CONVERT LOCATIONS GEOJSON TO LOCATION DATA

function getProperty(properties, possibleNames, fallback = "Not specified") {

    for (const name of possibleNames) {

        if (
            properties[name] !== undefined &&
            properties[name] !== null &&
            properties[name] !== ""
        ) {
            return properties[name];
        }

    }

    // Check property names without considering capitalization
    const propertyKeys = Object.keys(properties);

    for (const name of possibleNames) {

        const matchingKey = propertyKeys.find(
            key => key.toLowerCase() === name.toLowerCase()
        );

        if (
            matchingKey &&
            properties[matchingKey] !== undefined &&
            properties[matchingKey] !== null &&
            properties[matchingKey] !== ""
        ) {
            return properties[matchingKey];
        }

    }

    return fallback;
}


function convertLocationsToData(locationsGeoJSON) {

    if (
        !locationsGeoJSON ||
        !Array.isArray(locationsGeoJSON.features)
    ) {
        throw new Error(
            "Invalid locations GeoJSON: Expected a FeatureCollection"
        );
    }

    const locations = [];

    locationsGeoJSON.features.forEach((feature, index) => {

        if (
            !feature.geometry ||
            feature.geometry.type !== "Point"
        ) {
            console.warn(
                `Skipping location feature ${index}: Geometry is not a Point`
            );
            return;
        }

        const coordinates = feature.geometry.coordinates;

        if (
            !coordinates ||
            coordinates.length < 2
        ) {
            console.warn(
                `Skipping location feature ${index}: Invalid coordinates`
            );
            return;
        }

        const properties = feature.properties || {};

        const longitude = coordinates[0];
        const latitude = coordinates[1];

        locations.push({

            name: getProperty(
                properties,
                ["name", "Name", "NAME", "location", "Location", "site_name", "facility_name"],
                `Location ${index + 1}`
            ),

            h100equ: getProperty(
                properties,
                ["h100equ", "H100equ", "h100_equivalents", "H100 equivalents"]
            ),

            power: getProperty(
                properties,
                ["power", "Power", "power_consumption", "Power consumption"]
            ),

            owner: getProperty(
                properties,
                ["owner", "Owner", "company", "Company"]
            ),

            users: getProperty(
                properties,
                ["users", "Users", "customers", "Customers"]
            ),

            country: getProperty(
                properties,
                ["country", "Country"],
                "United States"
            ),

            address: getProperty(
                properties,
                ["address", "Address", "full_address", "Full Address"]
            ),

            latitude,
            longitude

        });

    });

    return locations;
}


// 5. CREATE US MAP MASK

function createUSMask(usGeoJSON) {

    // Combine the boundary features if necessary

    let usFeature;

    if (usGeoJSON.type === "FeatureCollection") {

        usFeature = usGeoJSON.features.length === 1
            ? usGeoJSON.features[0]
            : turf.union(usGeoJSON);

    } else if (usGeoJSON.type === "Feature") {

        usFeature = usGeoJSON;

    } else {

        usFeature = turf.feature(usGeoJSON);

    }

    // Create a polygon covering the map

    const worldPolygon = turf.polygon([[
        [-180, -85],
        [180, -85],
        [180, 85],
        [-180, 85],
        [-180, -85]
    ]]);

    // Remove the US area from the world polygon

    const outsideUS = turf.difference(
        turf.featureCollection([
            worldPolygon,
            usFeature
        ])
    );

    // Draw the area outside the US

    if (outsideUS) {

        L.geoJSON(outsideUS, {

            style: {
                stroke: false,
                fillColor: "#e5e9e2",
                fillOpacity: 0.65
            },

            interactive: false

        }).addTo(map);

    }

    // Draw the US boundary on top of the mask

    L.geoJSON(usFeature, {

        style: {
            color: "#4b111e",
            weight: 2,
            fillOpacity: 0
        },

        interactive: false

    }).addTo(map);

}


// 6. CREATE BUFFER LAYERS

function createBufferLayers(locations) {

    buffer1kmLayer = L.layerGroup();
    buffer5kmLayer = L.layerGroup();
    buffer10kmLayer = L.layerGroup();

    locations.forEach(location => {

        const coordinates = [
            location.latitude,
            location.longitude
        ];

        // 1 km Buffer

        L.circle(coordinates, {

            radius: 1000,
            color: "#F5C542",
            fillColor: "#F5C542",
            fillOpacity: 0.10,
            weight: 1,
            dashArray: "5, 5"

        }).addTo(buffer1kmLayer);


        // 5 km Buffer

        L.circle(coordinates, {

            radius: 5000,
            color: "#E58B35",
            fillColor: "#E58B35",
            fillOpacity: 0.06,
            weight: 1,
            dashArray: "5, 5"

        }).addTo(buffer5kmLayer);


        // 10 km Buffer

        L.circle(coordinates, {

            radius: 10000,
            color: "#D9534F",
            fillColor: "#D9534F",
            fillOpacity: 0.04,
            weight: 1,
            dashArray: "5, 5"

        }).addTo(buffer10kmLayer);

    });

}


// 7. CREATE POPUP

function createPopupContent(location) {

    return `
        <div class="map-popup">

            <h3>${location.name}</h3>

            <p>
                <strong>Owner:</strong>
                ${location.owner}
            </p>

            <p>
                <strong>Users:</strong>
                ${location.users}
            </p>

            <p>
                <strong>Country:</strong>
                ${location.country}
            </p>

            <p>
                <strong>Power consumption:</strong>
                ${location.power}
            </p>

            <p>
                <strong>H100 equivalents:</strong>
                ${location.h100equ}
            </p>

            <p>
                <strong>Address:</strong>
                ${location.address}
            </p>

        </div>
    `;

}


// 8. CREATE LOCATION MARKERS

function createLocationMarkers(locations) {

    locationLayer = L.layerGroup();

    locations.forEach(location => {

        const marker = L.marker(

            [
                location.latitude,
                location.longitude
            ],

            {
                icon: L.divIcon({

                    className: "google-style-pin",

                    html: `
                        <div class="pin">
                            <div class="pin-center"></div>
                        </div>
                    `,

                    iconSize: [30, 42],
                    iconAnchor: [15, 42],
                    popupAnchor: [0, -40]

                })
            }

        );

        marker.bindPopup(
            createPopupContent(location)
        );

        marker.addTo(locationLayer);

    });

    locationLayer.addTo(map);

}


// 9. LOAD MAJOR LAKES AND RESERVOIRS

async function loadMajorWaterBodies() {

    const response = await fetch(
        "./data/major-water-bodies.geojson"
    );

    if (!response.ok) {
        throw new Error("Could not load major water bodies");
    }

    return await response.json();

}


// 10. CREATE MAJOR WATER LAYER

function createMajorWaterLayer(waterGeoJSON) {

    return L.geoJSON(waterGeoJSON, {

        style: {

            color: "#004B78",
            weight: 1.5,
            fillColor: "#168BD2",
            fillOpacity: 0.75

        },

        onEachFeature: function(feature, layer) {

            const name =
                feature.properties.NAME || "Unnamed water body";

            const type =
                feature.properties.FEATURE || "Water body";

            const area =
                feature.properties.SQMI;

            layer.bindPopup(`
                <strong>${name}</strong><br>
                Type: ${type}<br>
                Area: ${
                    area != null
                        ? area + " square miles"
                        : "Not available"
                }
            `);

        }

    });

}


// 11. LOAD AND CREATE MAJOR RIVERS

async function loadMajorRivers() {

    const url =
        "https://services.arcgis.com/o6oETlrWetREI1A2/ArcGIS/rest/services/us_rivers/FeatureServer/0/query" +
        "?where=1%3D1" +
        "&outFields=NAME%2CSYSTEM%2CMILES" +
        "&returnGeometry=true" +
        "&outSR=4326" +
        "&f=geojson";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load major rivers");
    }

    return await response.json();

}


function createMajorRiversLayer(riversGeoJSON) {

    return L.geoJSON(riversGeoJSON, {

        style: {

            color: "#003B73",
            weight: 2.5,
            opacity: 0.9

        },

        onEachFeature: function(feature, layer) {

            const name =
                feature.properties.NAME || "Unnamed river";

            const system =
                feature.properties.SYSTEM || "Not specified";

            const length =
                feature.properties.MILES;

            layer.bindPopup(`
                <strong>${name}</strong><br>
                River system: ${system}<br>
                Length: ${
                    length != null
                        ? Number(length).toFixed(1) + " miles"
                        : "Not available"
                }
            `);

        }

    });

}


// 12. INITIALIZE MAP

export async function initializeMap() {

    // Initialize Leaflet map

    map = L.map("map", {

        center: initialCenter,
        zoom: initialZoom,
        minZoom: 3,
        maxBounds: usBounds,
        maxBoundsViscosity: 1

    });


    // OpenStreetMap background

    L.tileLayer(

        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

        {
            attribution: "&copy; OpenStreetMap contributors"
        }

    ).addTo(map);


    // Load and display the US boundary

    const usGeoJSON = await loadUSBoundary();

    createUSMask(usGeoJSON);


    // Load locations from GeoJSON

    console.log("Loading locations...");

    const locationsGeoJSON = await loadLocations();

    const locations =
        convertLocationsToData(locationsGeoJSON);

    console.log(
        "Locations loaded:",
        locations.length
    );


    // Create location markers

    createLocationMarkers(locations);


    // Load major lakes and reservoirs

    console.log("Loading major lakes and reservoirs...");

    const majorWaterGeoJSON =
        await loadMajorWaterBodies();

    const majorWaterLayer =
        createMajorWaterLayer(majorWaterGeoJSON);

    majorWaterLayer.addTo(map);


    // Load major rivers

    console.log("Loading major rivers...");

    const majorRiversGeoJSON =
        await loadMajorRivers();

    const majorRiversLayer =
        createMajorRiversLayer(majorRiversGeoJSON);

    majorRiversLayer.addTo(map);


    // Create buffer layers

    createBufferLayers(locations);


    // Layer control

    const overlayMaps = {

        "Locations": locationLayer,

        "Major Lakes and Reservoirs": majorWaterLayer,

        "Major Rivers": majorRiversLayer,

        "1 km Buffer": buffer1kmLayer,

        "5 km Buffer": buffer5kmLayer,

        "10 km Buffer": buffer10kmLayer

    };


    L.control.layers(

        null,

        overlayMaps,

        {
            collapsed: false
        }

    ).addTo(map);


    // Legend

    const legend = L.control({

        position: "bottomright"

    });


    legend.onAdd = function() {

        const div = L.DomUtil.create(
            "div",
            "map-legend"
        );

        div.innerHTML = `

            <h4>Map Legend</h4>

            <p>
                <span style="
                    display:inline-block;
                    width:9px;
                    height:9px;
                    border-radius:50%;
                    background:#EA4335;
                    border:1px solid white;
                    box-shadow:0 1px 3px #777;
                    margin-right:6px;">
                </span>
                Locations
            </p>


            <p>
                <span style="
                    display:inline-block;
                    width:18px;
                    height:3px;
                    background:#003B73;
                    margin-right:6px;">
                </span>
                Major Rivers
            </p>


            <p>
                <span style="
                    display:inline-block;
                    width:12px;
                    height:12px;
                    background:#168BD2;
                    border:1px solid #004B78;
                    margin-right:6px;">
                </span>
                Major Lakes and Reservoirs
            </p>


            <p style="color:#C18B00;">
                - - - 1 km Buffer
            </p>


            <p style="color:#E58B35;">
                - - - 5 km Buffer
            </p>


            <p style="color:#D9534F;">
                - - - 10 km Buffer
            </p>

        `;

        return div;

    };


    legend.addTo(map);


    // Show the entire United States

    map.fitBounds(usBounds, {

        padding: [20, 20]

    });


    setTimeout(() => {

        map.invalidateSize();

    }, 100);


    console.log("Map initialized successfully.");


    return locations.length;

}


// 13. RESET MAP

export function resetMap() {

    if (map) {

        map.fitBounds(usBounds, {

            padding: [20, 20]

        });

    }

}
