export const parseKml = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target.result;
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(text, "text/xml");

                // Check for parse errors
                const parseError = xmlDoc.getElementsByTagName("parsererror");
                if (parseError.length > 0) {
                    reject(new Error("Error parsing XML"));
                    return;
                }

                const placemarks = xmlDoc.getElementsByTagName("Placemark");

                // Find first Polygon
                for (let i = 0; i < placemarks.length; i++) {
                    const polygon = placemarks[i].getElementsByTagName("Polygon")[0];
                    if (polygon) {
                        // Extract coordinates
                        const outerBoundary = polygon.getElementsByTagName("outerBoundaryIs")[0];
                        if (!outerBoundary) continue;

                        const linearRing = outerBoundary.getElementsByTagName("LinearRing")[0];
                        if (!linearRing) continue;

                        const coordinatesTag = linearRing.getElementsByTagName("coordinates")[0];
                        if (!coordinatesTag) continue;

                        const rawCoords = coordinatesTag.textContent.trim();
                        const pointStrings = rawCoords.split(/\s+/);

                        const coordinates = pointStrings.map(p => {
                            // KML is lng,lat,alt
                            const parts = p.split(',');
                            const lng = parseFloat(parts[0]);
                            const lat = parseFloat(parts[1]);
                            // Ignore alt for now as we define flight height
                            if (isNaN(lng) || isNaN(lat)) return null;
                            return [lng, lat];
                        }).filter(p => p !== null);

                        // Return GeoJSON Feature
                        const geoJson = {
                            type: "Feature",
                            properties: {
                                name: placemarks[i].getElementsByTagName("name")[0]?.textContent || "KML Area"
                            },
                            geometry: {
                                type: "Polygon",
                                coordinates: [coordinates]
                            }
                        };
                        resolve(geoJson);
                        return;
                    }
                }
                reject(new Error("No valid Polygon found in KML file."));
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = (err) => reject(err);
        reader.readAsText(file);
    });
};
