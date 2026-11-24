

/*
INTERACTIVE STORY MAP
Project: Data Centers & Natural Resources
Library: Leaflet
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
// 2. INITIALIZE MAP
// ==========================================

let map;
let dataCenterLayer;

const initialCenter = [34.9979829, -90.0348674];
const initialZoom = 8;

export function initializeMap() {

    map = L.map('map', {
        center: initialCenter,
        zoom: initialZoom,
        minZoom: 2
    });

    // OpenStreetMap background

    L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            attribution: '&copy; OpenStreetMap contributors'
        }
    ).addTo(map);


    // ==========================================
    // 3. CREATE DATA CENTER MARKERS
    // ==========================================

    dataCenterLayer = L.layerGroup();

    dataCenters.forEach(center => {

        const marker = L.circleMarker(
            [center.latitude, center.longitude],
            {
                radius: 9,
                color: '#174A72',
                fillColor: '#2986C8',
                fillOpacity: 0.85,
                weight: 2
            }
        );

        const popupContent = `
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

            </div>
        `;

        marker.bindPopup(popupContent);

        marker.addTo(dataCenterLayer);

    });

    dataCenterLayer.addTo(map);


    // ==========================================
    // 4. LAYER CONTROL
    // ==========================================

    const overlayMaps = {
        "Data Centers": dataCenterLayer
    };

    L.control.layers(
        null,
        overlayMaps,
        { collapsed: false }
    ).addTo(map);


    // ==========================================
    // 5. MAP LEGEND
    // ==========================================

    const legend = L.control({
        position: 'bottomright'
    });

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

    return dataCenters.length;
}


// ==========================================
// 6. RESET MAP
// ==========================================

export function resetMap() {

    if (map) {
        map.setView(initialCenter, initialZoom);
    }

}
