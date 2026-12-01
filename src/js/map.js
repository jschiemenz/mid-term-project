
/*
INTERACTIVE STORY MAP
Project: Data Centers & Natural Resources
Library: Leaflet + Turf.js
Water Data: OpenStreetMap / Overpass API
*/

// ==========================================
// 1. DATA CENTERS
// ==========================================

const dataCenters = [
    {
        name: "Colossus 2",
        h100equ: "11116725618999500,00",
        power: "946 MW",
        owner: "SpaceXAI #confident",
        users: "Anthropic #confident, Cursor #confident, SpaceXAI #confident",
        country: "United States",
        address: "5420 Tulane Rd, Memphis, TN 38109",
        latitude: 34.9979829,
        longitude: -90.0348674
    }
];


// ==========================================
// 2. INITIALIZE VARIABLES
// ==========================================

let map;
let dataCenterLayer;
let waterLayer;
let buffer1kmLayer;
let buffer5kmLayer;
let buffer10kmLayer;

const markerReferences = new Map();

const initialCenter = [34.9979829, -90.0348674];
const initialZoom = 8;


// ==========================================
// 3. LOAD WATER DATA FROM OSM
// ==========================================

async function loadWaterData() {

    const bounds = map.getBounds();

    const south = bounds.getSouth();
    const west = bounds.getWest();
    const north = bounds.getNorth();
    const east = bounds.getEast();

    const bbox = `${south},${west},${north},${east}`;

    const query = `
        [out:json][timeout:60];

        (
            way["waterway"~"^(river|stream|canal)$"](${bbox});
            way["natural"="water"](${bbox});
            relation["natural"="water"](${bbox});
            way["landuse"="reservoir"](${bbox});
        );

        out geom;
    `;

    const response = await fetch(
        "https://overpass-api.de/api/interpreter",
        {
            method: "POST",
            body: "data=" + encodeURIComponent(query)
        }
    );

    if (!response.ok) {
        throw new Error("OSM data could not be loaded");
    }

    return await response.json();
}


// ==========================================
// 4. CONVERT OSM DATA TO GEOJSON
// ==========================================

function convertWaterToGeoJSON(osmData) {

    const features = [];

    osmData.elements.forEach(element => {

        if (!element.geometry) return;

        const tags = element.tags || {};

        // Ignore unsupported water objects
        const isWaterway = !!tags.waterway;

        const coordinates = element.geometry.map(
            point => [point.lon, point.lat]
        );

        // RIVERS, STREAMS AND CANALS

        if (isWaterway && coordinates.length >= 2) {

            features.push({
                type: "Feature",

                properties: {
                    name: tags.name || "Unnamed waterway",
                    type: tags.waterway
                },

                geometry: {
                    type: "LineString",
                    coordinates: coordinates
                }
            });

        }

        // LAKES AND RESERVOIRS

        else if (
            !isWaterway &&
            coordinates.length >= 4 &&
            element.type === "way"
        ) {

            const first = coordinates[0];
            const last = coordinates[coordinates.length - 1];

            // Close polygon

            if (
                first[0] !== last[0] ||
                first[1] !== last[1]
            ) {
                coordinates.push(first);
            }

            features.push({
                type: "Feature",

                properties: {
                    name: tags.name || "Unnamed water body",
                    type: tags.water || tags.natural || "water"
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
        features: features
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
    let nearestWater = "Unknown";

    waterGeoJSON.features.forEach(feature => {

        let distance;

        try {

            if (feature.geometry.type === "LineString") {

                const nearest = turf.nearestPointOnLine(
                    feature,
                    point,
                    { units: "kilometers" }
                );

                distance = turf.distance(
                    point,
                    nearest,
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
                distance !== undefined &&
                Number.isFinite(distance) &&
                distance < minimumDistance
            ) {

                minimumDistance = distance;

                nearestWater = feature.properties.name;

            }

        } catch (error) {

            console.warn("Could not calculate water distance:", error);

        }

    });

    return {

        distance: minimumDistance,

        nearestWater: nearestWater

    };
}


// ==========================================
// 6. CREATE WATER LAYER
// ==========================================

function createWaterLayer(waterGeoJSON) {

    waterLayer = L.geoJSON(waterGeoJSON, {

        style: function(feature) {

            if (feature.geometry.type === "Polygon") {

                return {
                    color: "#1677B8",
                    fillColor: "#45B8E8",
                    fillOpacity: 0.4,
                    weight: 1
                };

            }

            return {
                color: "#1677B8",
                weight: 2,
                opacity: 0.9
            };

        },

        onEachFeature: function(feature, layer) {

            layer.bindPopup(
                `<strong>${feature.properties.name}</strong><br>
                 Type: ${feature.properties.type}`
            );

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

        // 1 KM BUFFER

        L.circle(coordinates, {

            radius: 1000,

            color: "#F5C542",
            fillColor: "#F5C542",
            fillOpacity: 0.10,

            weight: 1,
            dashArray: "5, 5"

        }).addTo(buffer1kmLayer);


        // 5 KM BUFFER

        L.circle(coordinates, {

            radius: 5000,

            color: "#E58B35",
            fillColor: "#E58B35",
            fillOpacity: 0.06,

            weight: 1,
            dashArray: "5, 5"

        }).addTo(buffer5kmLayer);


        // 10 KM BUFFER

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
// 8. CREATE DATA CENTER POPUP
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

            <p>
                <strong>Owner:</strong>
                ${center.owner}
            </p>

            <p>
                <strong>Users:</strong>
                ${center.users}
            </p>

            <p>
                <strong>Country:</strong>
                ${center.country}
            </p>

            <p>
                <strong>Power consumption:</strong>
                ${center.power}
            </p>

            <p>
                <strong>H100 equivalents:</strong>
                ${center.h100equ}
            </p>

            <p>
                <strong>Address:</strong>
                ${center.address}
            </p>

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

        const marker = L.circleMarker(

            [center.latitude, center.longitude],

            {

                radius: 9,

                color: "#174A72",

                fillColor: "#2986C8",

                fillOpacity: 0.85,

                weight: 2

            }

        );

        marker.bindPopup(createPopupContent(center));

        markerReferences.set(center.name, marker);

        marker.addTo(dataCenterLayer);

    });

    dataCenterLayer.addTo(map);

}


// ==========================================
// 10. INITIALIZE MAP
// ==========================================

export async function initializeMap() {

    map = L.map("map", {

        center: initialCenter,

        zoom: initialZoom,

        minZoom: 2

    });


    // OPENSTREETMAP BASEMAP

    L.tileLayer(

        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

        {

            attribution: "&copy; OpenStreetMap contributors"

        }

    ).addTo(map);


    // DATA CENTER MARKERS

    createDataCenterMarkers();


    // BUFFER LAYERS

    createBufferLayers();


    // LOAD OSM WATER DATA

    try {

        console.log("Loading water data from OSM...");

        const osmData = await loadWaterData();

        const waterGeoJSON = convertWaterToGeoJSON(osmData);

        console.log(
            "Water features loaded:",
            waterGeoJSON.features.length
        );


        // CREATE WATER LAYER

        createWaterLayer(waterGeoJSON);

        waterLayer.addTo(map);


        // CALCULATE WATER DISTANCE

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

        });


        console.log("Water proximity calculation completed.");

    }

    catch (error) {

        console.error("Error loading water data:", error);

    }


    // ==========================================
    // 11. LAYER CONTROL
    // ==========================================

    const overlayMaps = {

        "Data Centers": dataCenterLayer,

        "Water Bodies (OSM)": waterLayer,

        "1 km Buffer": buffer1kmLayer,

        "5 km Buffer": buffer5kmLayer,

        "10 km Buffer": buffer10kmLayer

    };

    L.control.layers(

        null,

        overlayMaps,

        { collapsed: false }

    ).addTo(map);


    // ==========================================
    // 12. MAP LEGEND
    // ==========================================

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
                    width:12px;
                    height:12px;
                    border-radius:50%;
                    background:#2986C8;
                    margin-right:6px;">
                </span>
                Data Centers
            </p>

            <p>
                <span style="
                    display:inline-block;
                    width:18px;
                    height:3px;
                    background:#1677B8;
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


    return dataCenters.length;

}


// ==========================================
// 13. RESET MAP
// ==========================================

export function resetMap() {

    if (map) {

        map.setView(
            initialCenter,
            initialZoom
        );

    }

}
