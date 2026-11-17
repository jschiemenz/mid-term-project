
   INTERACTIVE STORY MAP
   Project: Data Centers & Natural Resources
   Library: Leaflet

// 1. INITIALIZE MAP

const map = L.map('map', {
    center: [30, 10],
    zoom: 2,
    minZoom: 2
});

// Background map (OpenStreetMap)
const baseMap = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);


// 2. DATA CENTERS
// Replace here with our data when we have them. 
// Coordinates must be [latitude, longitude].

const dataCenters = [
    {
        name: "Example Data Center 1",
        company: "Example Company",
        country: "Austria",
        latitude: 47.4979,
        longitude: 19.0402,
        energy: "Add energy consumption",
        description: "Example description."
    },

    {
        name: "Example Data Center 2",
        company: "Example Company",
        country: "Germany",
        latitude: 50.1109,
        longitude: 8.6821,
        energy: "Add energy consumption",
        description: "Example description."
    }

];

// 3. CREATE DATA CENTER MARKERS

const dataCenterLayer = L.layerGroup();

dataCenters.forEach(center => {

    const marker = L.circleMarker(
        [center.latitude, center.longitude],
        {
            radius: 8,
            color: '#174A72',
            fillColor: '#2986C8',
            fillOpacity: 0.85,
            weight: 2
        }
    );

    const popupContent = `
        <div class="map-popup">
            <h3>${center.name}</h3>
            <p><strong>Company:</strong> ${center.company}</p>
            <p><strong>Country:</strong> ${center.country}</p>
            <p><strong>Energy use:</strong> ${center.energy}</p>
            <p><strong>Water use:</strong> ${center.water}</p>
            <p>${center.description}</p>
        </div>
    `;

    marker.bindPopup(popupContent);

    marker.addTo(dataCenterLayer);

});

dataCenterLayer.addTo(map);


// 4. GEOJSON SUPPORT
// When locations.geojson is ready, change
// LOAD_GEOJSON to true.

const LOAD_GEOJSON = false;

if (LOAD_GEOJSON) {

    fetch('./data/locations.geojson')
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not load GeoJSON file");
            }
            return response.json();
        })
        .then(geojsonData => {

            const geojsonLayer = L.geoJSON(geojsonData, {

                pointToLayer: function(feature, latlng) {
                    return L.circleMarker(latlng, {
                        radius: 8,
                        color: '#174A72',
                        fillColor: '#2986C8',
                        fillOpacity: 0.85
                    });
                },

                onEachFeature: function(feature, layer) {

                    const properties = feature.properties || {};

                    const popup = `
                        <h3>${properties.name || "Data Center"}</h3>
                        <p><strong>Company:</strong>
                        ${properties.company || "Unknown"}</p>
                        <p><strong>Country:</strong>
                        ${properties.country || "Unknown"}</p>
                        <p><strong>Water use:</strong>
                        ${properties.water || "Unknown"}</p>
                        <p><strong>Energy use:</strong>
                        ${properties.energy || "Unknown"}</p>
                    `;

                    layer.bindPopup(popup);
                }

            }).addTo(map);

            // Optional: zoom to the GeoJSON features
            if (geojsonLayer.getLayers().length > 0) {
                map.fitBounds(geojsonLayer.getBounds(), {
                    padding: [30, 30],
                    maxZoom: 8
                });
            }

        })
        .catch(error => {
            console.error("GeoJSON error:", error);
        });
}


// 6. LAYER CONTROL

const overlayMaps = {
    "Data Centers": dataCenterLayer,
};

L.control.layers(
    null,
    overlayMaps,
    { collapsed: false }
).addTo(map);


// 7. MAP LEGEND

const legend = L.control({ position: 'bottomright' });

legend.onAdd = function() {

    const div = L.DomUtil.create('div', 'map-legend');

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
    `;

    return div;
};

legend.addTo(map);
