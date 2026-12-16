
/*STORY.JS
Creates the interactivity of the story map
map.js
*/


import {
    initializeMap,
    resetMap
} from './map.js';


// 1. INITIALIZE STORY MAP


document.addEventListener('DOMContentLoaded', async function() {

    try {

        
        const numberOfLocations = await initializeMap();


// 2. UPDATE LOCATION COUNT
    

        const locationCount = document.getElementById(
            'location-count'
        );

        if (locationCount) {

            locationCount.textContent =
                `Data centers displayed: ${numberOfLocations}`;

        }

        
// 3. SCROLL-BASED CHAPTER ACTIVATION 
    

        const chapters = document.querySelectorAll('.chapter');

        const observer = new IntersectionObserver((entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    // Remove active class from all chapters
                    chapters.forEach((chapter) => {
                        chapter.classList.remove('active');
                    });

                    // Activate the chapter currently in view
                    entry.target.classList.add('active');
                }

            });

        }, {
            threshold: 0.5
        });

        // Observe every chapter
        chapters.forEach((chapter) => {
            observer.observe(chapter);
        });



// 3. CREATE THE RESET MAP BUTTON


        const resetButton = document.getElementById('reset-map');

        if (resetButton) {

            resetButton.addEventListener('click', function() {

                resetMap();

            });

        }

    }

    catch (error) {

        console.error('Error initializing story map:', error);

    }

});
