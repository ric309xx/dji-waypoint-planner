import * as turf from '@turf/turf';

export const generateWaypoints = (geojson, settings) => {
    if (!geojson || !geojson.geometry || !settings) return null;

    const { spacing, altitude, speed } = settings;
    // const polygon = geojson; // Expecting a Feature or Geometry

    // Ensure we have a Feature
    // Debug input
    console.log("Generator Input:", geojson);

    // Robustly handle input
    let polyFeature;
    try {
        if (geojson.type === 'Feature') {
            polyFeature = geojson;
        } else if (geojson.type === 'Polygon' || geojson.type === 'MultiPolygon') {
            polyFeature = turf.feature(geojson);
        } else {
            console.error("Invalid geometry type:", geojson.type);
            throw new Error("Invalid geometry object received: " + (geojson.type || 'unknown'));
        }
    } catch (e) {
        console.error("Error processing geometry:", e);
        throw new Error("Geometry processing failed: " + e.message);
    }

    // 1. Calculate BBox
    const bbox = turf.bbox(polyFeature); // [minX, minY, maxX, maxY]
    const [minX, minY, maxX, maxY] = bbox;

    // 2. Iterate scanning lines (North-South progression, East-West lines)
    // const rows = []; // Unused

    // Start slightly below minY to ensure coverage or exactly at minY?
    // Use turf.destination to calculate 'spacing' northward
    // const startPoint = turf.point([minX, minY]); // Unused

    // Calculate scan lines
    // We need to loop until we exceed maxY.
    // Variable to track current Lat.
    let currentLat = minY;

    const scanLines = [];
    let index = 0;

    while (currentLat <= maxY) {
        // Create a horizontal line from minX to maxX (extended slightly to be safe)
        // Actually turf can handle intersections exactly on edge, but safe is better.
        const line = turf.lineString([[minX - 0.01, currentLat], [maxX + 0.01, currentLat]]);

        // Find intersections with the polygon boundary
        // Note: We need the polygon lines (outline)
        // turf.lineIntersect works against the Polygon feature directly too in new versions? 
        // Safest is to convert polygon to lineString (outline)
        const outline = turf.polygonToLine(polyFeature);
        // Handles MultiPolygon or single Polygon. polygonToLine usually returns Feature<LineString> or MultiLineString.

        const intersects = turf.lineIntersect(line, outline);

        if (intersects && intersects.features.length > 0) {
            // Get coordinate pairs
            // Sort by longitude (X)
            const points = intersects.features.map(f => f.geometry.coordinates).sort((a, b) => a[0] - b[0]);

            // Connect pairs: P1-P2, P3-P4 (if complex shape)
            for (let i = 0; i < points.length; i += 2) {
                if (i + 1 < points.length) {
                    const p1 = points[i];
                    const p2 = points[i + 1];

                    // This segment is inside the polygon
                    // Check if we should reverse it for Zig-Zag
                    // Even rows: Left -> Right, Odd rows: Right -> Left
                    if (index % 2 !== 0) {
                        scanLines.push([p2, p1]);
                    } else {
                        scanLines.push([p1, p2]);
                    }
                }
            }
        }

        // Move North by 'spacing' meters
        // To get next Lat, we use turf.destination from a reference point at currentLat
        // We assume minimal longitude distortion for calculating new Lat step, or just calculate from center
        const currentPoint = turf.point([minX, currentLat]);
        const nextPoint = turf.destination(currentPoint, spacing, 0, { units: 'meters' });
        currentLat = nextPoint.geometry.coordinates[1];

        // Safety break
        index++;
        if (index > 10000) break;
    }

    // 3. Flatten to single path
    // scanLines is an array of segments [[p1, p2], [p3, p4], ...]
    // We need to connect them.
    // Standard Lawn Mower: Connect End of Row N to Start of Row N+1

    const flatPoints = [];
    scanLines.forEach(segment => {
        flatPoints.push(segment[0]);
        flatPoints.push(segment[1]);
    });

    // 4. Create Waypoint Actions / Metadata
    // For basic KML, just LineString is enough to show path.
    // For Waypoints, we create points at each vertex.

    // Output format:
    // {
    //   type: "FeatureCollection",
    //   features: [
    //      { type: "Feature", geometry: { type: "LineString", coordinates: flatPoints }, properties: { ... } }
    //   ]
    // }

    const waypoints = flatPoints.map((coord, idx) => ({
        index: idx,
        coordinates: [...coord, altitude],
        speed: speed
    }));

    return {
        waypoints,
        path: {
            type: "Feature",
            properties: {
                stroke: "#ff0000",
                "stroke-width": 2
            },
            geometry: {
                type: "LineString",
                coordinates: flatPoints
            }
        }
    };
};
