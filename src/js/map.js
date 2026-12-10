
/*
INTERACTIVE STORY MAP
Data Centers & Natural Resources
Leaflet + Turf.js + OpenStreetMap
*/

// ==========================================
// 1. DATA CENTERS
// ==========================================

const dataCenters = [
    {
        name: "Colossus",
        h100equ: "11116725618999500,00",
        power: "946 MW",
        owner: "SpaceXAI #confident",
        users: "Anthropic #confident, Cursor #confident, SpaceXAI #confident",
        country: "United States",
        address: "5420 Tulane Rd, Memphis, TN 38109",
        latitude: 34.9979829,
        longitude: -90.0348674
    },
    {
        name: "OpenAI Stargate Abilene",
        h100equ: "10186963112683200,00",
        power: "824 MW",
        owner: "Oracle #confident",
        users: "OpenAI #confident",
        country: "United States",
        address: "5502 Spinks Rd, Abilene, TX 79601",
        latitude: 32.4942321,
        longitude: -99.8009071
    },
    {
        name: "Anthropic-Amazon New Carlisle",
        h100equ: "8184284992420410,00",
        power: "1037 MW",
        owner: "Amazon #confident",
        users: "Anthropic #confident",
        country: "United States",
        address: "55001 Larrison Blvd, New Carlisle, IN 46552",
        latitude: 41.6757079,
        longitude: -86.4624847
    },
    {
        name: "Microsoft Fairwater Atlanta",
        h100equ: "7687687220818600,00",
        power: "636 MW",
        owner: "Microsoft #confident",
        users: "OpenAI #likely, Microsoft #likely",
        country: "United States",
        address: "1435 Hwy 54 W, Fayetteville, GA 30214",
        latitude: 33.44614650386647,
        longitude: -84.52420032547998
    }
];


// ==========================================
// 2. CONFIGURATION
// ==========================================

const WATER_SEARCH_RADIUS = 10000;

const initialCenter = [39, -98];
const initialZoom = 4;

const usBounds = L.latLngBounds(
    [24.3, -125.0],
    [49.5, -66.5]
);

let map;
let dataCenterLayer;
let waterLayer;
let buffer1kmLayer;
let buffer5kmLayer;
let buffer10kmLayer;

const markerReferences = new Map();

// ==========================================
// 3. LOAD US AREA OF INTEREST
// ==========================================

async function loadUSBoundary() {

    const response = await fetch("./data/geoBoundaries-USA-ADM1_simplified.geojson");

    if (!response.ok) {
        throw new Error("Could not load US boundary GeoJSON");
    }

    const usGeoJSON = await response.json();

    return usGeoJSON;
}

// ==========================================
// 4. CREATE US MAP MASK
// ==========================================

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
// ==========================================
// 3. LOAD WATER DATA FROM OSM
// ==========================================

async function loadWaterData() {

    const allElements = new Map();

    for (const center of dataCenters) {

        const lat = center.latitude;
        const lon = center.longitude;

        const query = `
            [out:json][timeout:60];

            (
                way(around:${WATER_SEARCH_RADIUS},${lat},${lon})
                    ["waterway"~"^(river|stream|canal)$"];

                way(around:${WATER_SEARCH_RADIUS},${lat},${lon})
                    ["natural"="water"];

                way(around:${WATER_SEARCH_RADIUS},${lat},${lon})
                    ["landuse"="reservoir"];

                relation(around:${WATER_SEARCH_RADIUS},${lat},${lon})
                    ["natural"="water"];

                relation(around:${WATER_SEARCH_RADIUS},${lat},${lon})
                    ["landuse"="reservoir"];
            );

            out geom;
        `;

        try {

            const response = await fetch(
                "https://overpass-api.de/api/interpreter",
                {
                    method: "POST",
                    body: "data=" + encodeURIComponent(query)
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();

            result.elements.forEach(element => {
                allElements.set(
                    `${element.type}/${element.id}`,
                    element
                );
            });

        } catch (error) {

            console.error(
                `OSM request failed for ${center.name}:`,
                error
            );

        }

    }

    return {
        elements: Array.from(allElements.values())
    };

}


// ==========================================
// 4. CONVERT OSM DATA TO GEOJSON
// ==========================================

function convertWaterToGeoJSON(osmData) {

    const features = [];

    osmData.elements.forEach(element => {

        if (!element.geometry || !element.tags) return;

        const tags = element.tags;

        const coordinates = element.geometry.map(point => [
            point.lon,
            point.lat
        ]);

        if (
            tags.waterway &&
            coordinates.length >= 2
        ) {

            features.push({
                type: "Feature",
                properties: {
                    name: tags.name || "Unnamed waterway",
                    type: tags.waterway
                },
                geometry: {
                    type: "LineString",
                    coordinates
                }
            });

        }

        else if (
            element.type === "way" &&
            (
                tags.natural === "water" ||
                tags.landuse === "reservoir"
            ) &&
            coordinates.length >= 4
        ) {

            const first = coordinates[0];
            const last = coordinates[coordinates.length - 1];

            if (
                first[0] !== last[0] ||
                first[1] !== last[1]
            ) {
                coordinates.push([...first]);
            }

            features.push({
                type: "Feature",
                properties: {
                    name: tags.name || "Unnamed water body",
                    type: tags.water || tags.natural || tags.landuse
                },
                geometry: {
                    type: "Polygon",
                    coordinates: [coordinates]
                }
            });

        }

    });

    return {
        type: "FeatureCollection",
        features
    };

}


// ==========================================
// 5. CALCULATE DISTANCE TO NEAREST WATER
// ==========================================

function calculateWaterDistance(center, waterGeoJSON) {

    const point = turf.point([
        center.longitude,
        center.latitude
    ]);

    let minimumDistance = Infinity;
    let nearestWater = "No mapped water within 10 km";

    waterGeoJSON.features.forEach(feature => {

        try {

            let distance;

            if (feature.geometry.type === "LineString") {

                distance = turf.pointToLineDistance(
                    point,
                    feature,
                    { units: "kilometers" }
                );

            }

            else if (feature.geometry.type === "Polygon") {

                distance = Math.max(
                    0,
                    turf.pointToPolygonDistance(
                        point,
                        feature,
                        { units: "kilometers" }
                    )
                );

            }

            if (
                Number.isFinite(distance) &&
                distance < minimumDistance
            ) {

                minimumDistance = distance;
                nearestWater = feature.properties.name;

            }

        } catch (error) {

            console.warn("Distance error:", error);

        }

    });

    return {
        distance: minimumDistance,
        nearestWater
    };

}

// ==========================================
// 6. CREATE WATER LAYER
// ==========================================

function createWaterLayer(waterGeoJSON) {

    return L.geoJSON(waterGeoJSON, {

        style: function(feature) {

            if (feature.geometry.type === "Polygon") {

                return {
                    color: "#005B96",
                    fillColor: "#45B8E8",
                    fillOpacity: 0.55,
                    weight: 2
                };

            }

            return {
                color: "#0077B6",
                weight: 3,
                opacity: 1
            };

        },

        onEachFeature: function(feature, layer) {

            layer.bindPopup(`
                <strong>${feature.properties.name}</strong>
                <br>
                Type: ${feature.properties.type}
            `);

        }

    });

}


// ==========================================
// 7. CREATE BUFFER LAYERS
// ==========================================

function createBufferLayers() {

    buffer1kmLayer = L.layerGroup();
    buffer5kmLayer = L.layerGroup();
    buffer10kmLayer = L.layerGroup();

    dataCenters.forEach(center => {

        const coordinates = [
            center.latitude,
            center.longitude
        ];

        L.circle(coordinates, {
            radius: 1000,
            color: "#F5C542",
            fillColor: "#F5C542",
            fillOpacity: 0.10,
            weight: 1,
            dashArray: "5, 5"
        }).addTo(buffer1kmLayer);

        L.circle(coordinates, {
            radius: 5000,
            color: "#E58B35",
            fillColor: "#E58B35",
            fillOpacity: 0.06,
            weight: 1,
            dashArray: "5, 5"
        }).addTo(buffer5kmLayer);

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


// ==========================================
// 8. CREATE POPUP
// ==========================================

function createPopupContent(center) {

    let waterHTML = `
        <p><strong>Nearest water body:</strong> Loading...</p>
    `;

    if (center.waterInfo) {

        const distance = center.waterInfo.distance;

        waterHTML = `
            <p>
                <strong>Nearest water body:</strong>
                ${center.waterInfo.nearestWater}
            </p>

            <p>
                <strong>Distance to water:</strong>
                ${
                    Number.isFinite(distance)
                    ? distance.toFixed(2) + " km"
                    : "No water data available"
                }
            </p>
        `;

    }

    return `
        <div class="map-popup">

            <h3>${center.name}</h3>

            <p><strong>Owner:</strong> ${center.owner}</p>

            <p><strong>Users:</strong> ${center.users}</p>

            <p><strong>Country:</strong> ${center.country}</p>

            <p><strong>Power consumption:</strong> ${center.power}</p>

            <p><strong>H100 equivalents:</strong> ${center.h100equ}</p>

            <p><strong>Address:</strong> ${center.address}</p>

            <hr>

            <h4>Water Proximity</h4>

            ${waterHTML}

        </div>
    `;

}


// ==========================================
// 9. CREATE DATA CENTER MARKERS
// ==========================================

function createDataCenterMarkers() {

    dataCenterLayer = L.layerGroup();

    dataCenters.forEach(center => {

        const marker = L.marker(
            [center.latitude, center.longitude],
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

        marker.bindPopup(createPopupContent(center));

        markerReferences.set(center.name, marker);

        marker.addTo(dataCenterLayer);

    });

    dataCenterLayer.addTo(map);
}



// ==========================================
// 10. FIT MAP TO ALL DATA CENTERS
// ==========================================

function fitAllDataCenters() {

    const locations = dataCenters.map(center => [
        center.latitude,
        center.longitude
    ]);

    if (locations.length === 1) {

        map.setView(locations[0], 8);

    } else {

        map.fitBounds(
            L.latLngBounds(locations),
            {
                padding: [40, 40],
                maxZoom: 7
            }
        );

    }

}



// ==========================================
// MAJOR LAKES AND RESERVOIRS
// ==========================================

async function loadMajorWaterBodies() {

    const response = await fetch(
        "./data/major-water-bodies.geojson"
    );

    if (!response.ok) {
        throw new Error("Could not load major water bodies");
    }

    return await response.json();
}


function createMajorWaterLayer(waterGeoJSON) {

    return L.geoJSON(waterGeoJSON, {

        style: {
            color: "#004B78",
            weight: 1.5,
            fillColor: "#168BD2",
            fillOpacity: 0.75
        },

        onEachFeature: function(feature, layer) {

            const name = feature.properties.NAME || "Unnamed water body";
            const type = feature.properties.FEATURE || "Water body";
            const area = feature.properties.SQMI;

            layer.bindPopup(`
                <strong>${name}</strong><br>
                Type: ${type}<br>
                Area: ${area} square miles
            `);
        }
    });
}

// ==========================================
// 6C. LOAD AND CREATE MAJOR RIVERS
// ==========================================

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
// ==========================================
// 11. INITIALIZE MAP
// ==========================================

export async function initializeMap() {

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

// Load major lakes and reservoirs

const majorWaterGeoJSON = await loadMajorWaterBodies();

const majorWaterLayer =
    createMajorWaterLayer(majorWaterGeoJSON);

majorWaterLayer.addTo(map);

// Load major rivers
const majorRiversGeoJSON = await loadMajorRivers();
const majorRiversLayer =
    createMajorRiversLayer(majorRiversGeoJSON);
majorRiversLayer.addTo(map);

    // Data center markers

    createDataCenterMarkers();

    // Buffer layers

    createBufferLayers();

    // Initialize empty water layer

    waterLayer = L.layerGroup();

    // Load water data

    try {

        console.log("Loading OSM water data...");

        const osmData = await loadWaterData();

        const waterGeoJSON = convertWaterToGeoJSON(osmData);

        waterLayer = createWaterLayer(waterGeoJSON);

        waterLayer.addTo(map);

        console.log(
            "Water features loaded:",
            waterGeoJSON.features.length
        );

        // Calculate water distances

        dataCenters.forEach(center => {

            center.waterInfo = calculateWaterDistance(
                center,
                waterGeoJSON
            );

            const marker = markerReferences.get(center.name);

            if (marker) {
                marker.setPopupContent(
                    createPopupContent(center)
                );
            }

            console.log(center.name, center.waterInfo);

        });

    } catch (error) {

        console.error("Water loading failed:", error);

    }

    // Layer control

    const overlayMaps = {

        "Data Centers": dataCenterLayer,

        "Water Bodies (OSM)": waterLayer,

        "Major Lakes and Reservoirs": majorWaterLayer,

        "Major Rivers": majorRiversLayer,

        "1 km Buffer": buffer1kmLayer,

        "5 km Buffer": buffer5kmLayer,

        "10 km Buffer": buffer10kmLayer

    };

    L.control.layers(
        null,
        overlayMaps,
        { collapsed: false }
    ).addTo(map);

    // Legend

    const legend = L.control({
        position: "bottomright"
    });

    legend.onAdd = function() {

        const div = L.DomUtil.create("div", "map-legend");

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
                Data Centers
            </p>

            <p>
                <span style="
                    display:inline-block;
                    width:18px;
                    height:3px;
                    background:#0077B6;
                    margin-right:6px;">
                </span>
                Rivers and Streams
            </p>

            <p>
                <span style="
                    display:inline-block;
                    width:12px;
                    height:12px;
                    background:#45B8E8;
                    margin-right:6px;">
                </span>
                Lakes and Water Bodies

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

    // Show all Data Centers

   map.fitBounds(usBounds, {
    padding: [20, 20]
});
    setTimeout(() => {
        map.invalidateSize();
    }, 100);

    console.log("Map initialized successfully.");

    return dataCenters.length;

}


// ==========================================
// 12. RESET MAP
// ==========================================

export function resetMap() {

    if (map) {
        map.fitBounds(usBounds, {
            padding: [20, 20]
        });
    }

}
