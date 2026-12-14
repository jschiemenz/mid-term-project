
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

const BUFFER_RADIUS = 15000;

let map;
let locationLayer;
let buffer15kmLayer;


// 2. LOAD GEOJSON DATA

async function loadGeoJSON(url, errorMessage) {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(errorMessage);
    }

    return response.json();

}


async function loadUSBoundary() {

    return loadGeoJSON(
        "./data/geoBoundaries-USA-ADM1_simplified.geojson",
        "Could not load US boundary GeoJSON"
    );

}


async function loadLocations() {

    return loadGeoJSON(
        "./data/locations-featurelist.geojson",
        "Could not load locations GeoJSON"
    );

}


async function loadMajorWaterBodies() {

    return loadGeoJSON(
        "./data/major-water-bodies.geojson",
        "Could not load major water bodies"
    );

}


// 3. CONVERT LOCATIONS GEOJSON TO LOCATION DATA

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

        // GeoJSON coordinates are ordered as [longitude, latitude]
        if (
            !Array.isArray(coordinates) ||
            coordinates.length < 2 ||
            !Number.isFinite(coordinates[0]) ||
            !Number.isFinite(coordinates[1]) ||
            coordinates[0] < -180 ||
            coordinates[0] > 180 ||
            coordinates[1] < -90 ||
            coordinates[1] > 90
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
                ["name", "location", "site_name", "facility_name"],
                `Location ${index + 1}`
            ),

            h100equ: getProperty(
                properties,
                ["h100equ", "h100_equivalents", "H100 equivalents"]
            ),

            power: getProperty(
                properties,
                ["power", "power_consumption", "Power consumption"]
            ),

            owner: getProperty(
                properties,
                ["owner", "company"]
            ),

            users: getProperty(
                properties,
                ["users", "customers"]
            ),

            country: getProperty(
                properties,
                ["country"],
                "United States"
            ),

            address: getProperty(
                properties,
                ["address", "full_address", "Full Address"]
            ),

            latitude,
            longitude

        });

    });

    return locations;

}


// 4. ESCAPE HTML VALUES USED IN POPUPS

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


// 5. CREATE US MAP MASK

function createUSMask(usGeoJSON) {

    // Combine the boundary features if necessary
    let usFeature;

    if (usGeoJSON.type === "FeatureCollection") {

        if (!Array.isArray(usGeoJSON.features) || usGeoJSON.features.length === 0) {
            throw new Error("US boundary GeoJSON contains no features");
        }

        usFeature = usGeoJSON.features.length === 1
            ? usGeoJSON.features[0]
            : turf.union(usGeoJSON);

    } else if (usGeoJSON.type === "Feature") {

        usFeature = usGeoJSON;

    } else {

        usFeature = turf.feature(usGeoJSON);

    }

    if (!usFeature) {
        throw new Error("Could not create the US boundary feature");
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


// 6. CREATE 15 KM BUFFER LAYER

function createBufferLayer(locations) {

    buffer15kmLayer = L.layerGroup();

    locations.forEach(location => {

        const coordinates = [
            location.latitude,
            location.longitude
        ];

        L.circle(coordinates, {

            radius: BUFFER_RADIUS,
            color: "#D9534F",
            fillColor: "#D9534F",
            fillOpacity: 0.06,
            weight: 1.5,
            dashArray: "5, 5"

        }).addTo(buffer15kmLayer);

    });

    buffer15kmLayer.addTo(map);

}


// 7. CREATE LOCATION POPUPS

function createPopupContent(location) {

    return `
        <div class="map-popup">
            <h3>${escapeHTML(location.name)}</h3>

            <p>
                <strong>Owner:</strong>
                ${escapeHTML(location.owner)}
            </p>

            <p>
                <strong>Users:</strong>
                ${escapeHTML(location.users)}
            </p>

            <p>
                <strong>Country:</strong>
                ${escapeHTML(location.country)}
            </p>

            <p>
                <strong>Power consumption:</strong>
                ${escapeHTML(location.power)}
            </p>

            <p>
                <strong>H100 equivalents:</strong>
                ${escapeHTML(location.h100equ)}
            </p>

            <p>
                <strong>Address:</strong>
                ${escapeHTML(location.address)}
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


// 9. CREATE MAJOR WATER LAYER

function createMajorWaterLayer(waterGeoJSON) {

    return L.geoJSON(waterGeoJSON, {

        style: {
            color: "#004B78",
            weight: 1.5,
            fillColor: "#168BD2",
            fillOpacity: 0.75
        },

        onEachFeature: function(feature, layer) {

            const properties = feature.properties || {};
            const name = properties.NAME || "Unnamed water body";
            const type = properties.FEATURE || "Water body";
            const area = properties.SQMI;

            layer.bindPopup(`
                <strong>${escapeHTML(name)}</strong><br>
                Type: ${escapeHTML(type)}<br>
                Area: ${
                    area != null
                        ? `${escapeHTML(area)} square miles`
                        : "Not available"
                }
            `);

        }

    });

}


// 10. LOAD AND CREATE MAJOR RIVERS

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

    return response.json();

}


function createMajorRiversLayer(riversGeoJSON) {

    return L.geoJSON(riversGeoJSON, {

        style: {
            color: "#003B73",
            weight: 2.5,
            opacity: 0.9
        },

        onEachFeature: function(feature, layer) {

            const properties = feature.properties || {};
            const name = properties.NAME || "Unnamed river";
            const system = properties.SYSTEM || "Not specified";
            const length = properties.MILES;

            layer.bindPopup(`
                <strong>${escapeHTML(name)}</strong><br>
                River system: ${escapeHTML(system)}<br>
                Length: ${
                    length != null && Number.isFinite(Number(length))
                        ? `${Number(length).toFixed(1)} miles`
                        : "Not available"
                }
            `);

        }

    });

}


// 11. CREATE MAP LEGEND

function createMapLegend() {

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
                    margin-right:6px;">
                </span>
                Major Lakes and Reservoirs
            </p>

            <p style="color:#D9534F;">
                - - - 15 km Buffer
            </p>
        `;

        return div;

    };

    legend.addTo(map);

}


// 12. INITIALIZE MAP

export async function initializeMap() {

    // Avoid initializing the same map container more than once
    if (map) {
        map.remove();
        map = null;
    }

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

    // Add legend independently of data loading
    createMapLegend();

    // Load US boundary
    const usGeoJSON = await loadUSBoundary();
    createUSMask(usGeoJSON);

    // Load locations
    console.log("Loading locations...");

    const locationsGeoJSON = await loadLocations();
    const locations = convertLocationsToData(locationsGeoJSON);

    console.log("Locations loaded:", locations.length);

    // Create location markers and 15 km buffers
    createLocationMarkers(locations);
    createBufferLayer(locations);

    // Load lakes/reservoirs and rivers in parallel
    console.log("Loading major lakes, reservoirs, and rivers...");

    const [majorWaterGeoJSON, majorRiversGeoJSON] =
        await Promise.all([
            loadMajorWaterBodies(),
            loadMajorRivers()
        ]);

    // Create water layers
    const majorWaterLayer =
        createMajorWaterLayer(majorWaterGeoJSON);

    const majorRiversLayer =
        createMajorRiversLayer(majorRiversGeoJSON);

    majorWaterLayer.addTo(map);
    majorRiversLayer.addTo(map);

    // Add layer control
    const overlayMaps = {
        "Locations": locationLayer,
        "Major Lakes and Reservoirs": majorWaterLayer,
        "Major Rivers": majorRiversLayer,
        "15 km Buffer": buffer15kmLayer
    };

    L.control.layers(
        null,
        overlayMaps,
        {
            collapsed: false
        }
    ).addTo(map);

    // Show the entire United States
    map.fitBounds(usBounds, {
        padding: [20, 20]
    });

    // Ensure the map is rendered at the correct size
    requestAnimationFrame(() => {
        if (map) {
            map.invalidateSize();
        }
    });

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
