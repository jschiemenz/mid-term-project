
// ==========================================
// STORY.JS
// Interactive Story Map
// ==========================================

import {
    initializeMap,
    resetMap
} from './map.js';


// ==========================================
// 1. INITIALIZE STORY MAP
// ==========================================

document.addEventListener('DOMContentLoaded', function() {

    const numberOfLocations = initializeMap();


    // ==========================================
    // 2. UPDATE LOCATION COUNT
    // ==========================================

    const locationCount = document.getElementById(
        'location-count'
    );

    if (locationCount) {

        locationCount.textContent =
            `Data centers displayed: ${numberOfLocations}`;

    }


    // ==========================================
    // 3. RESET MAP BUTTON
    // ==========================================

    const resetButton = document.getElementById('reset-map');

    if (resetButton) {

        resetButton.addEventListener('click', function() {
            resetMap();
        });

    }

});
