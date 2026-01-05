import React, { useState } from 'react';
import MapComponent from './components/MapComponent';
import Sidebar from './components/Sidebar';
import { parseKml } from './utils/kmlParser';
import { generateWaypoints } from './utils/waypointGenerator';
import { exportToKmz } from './utils/kmlExporter';

function App() {
  const [geometry, setGeometry] = useState(null);
  const [flightSettings, setFlightSettings] = useState({
    altitude: 100,
    speed: 10,
    spacing: 50
  });
  const [isGenerated, setIsGenerated] = useState(false);
  const [generatedMission, setGeneratedMission] = useState(null);

  // Map callbacks
  const handleCreated = (geojson) => {
    setGeometry(geojson);
    setIsGenerated(false);
    setGeneratedMission(null);
  };

  const handleDeleted = () => {
    setGeometry(null);
    setIsGenerated(false);
    setGeneratedMission(null);
  };

  const handleEdited = (e) => {
    // Logic to update geometry on edit
    // For simplified flow, we assume single polygon
    // We'd ideally iterate layers to get the new geojson
    const layers = e.layers;
    layers.eachLayer(layer => {
      setGeometry(layer.toGeoJSON());
    });
    setIsGenerated(false);
    setGeneratedMission(null);
  }

  // Sidebar callbacks
  const handleSettingsChange = (key, value) => {
    setFlightSettings(prev => ({ ...prev, [key]: value }));
    // Invalidate generation if settings change?
    // User might want to tweak without re-generating immediately, but visual feedback is good.
    // We'll require explicit Regenerate.
  };

  const handleKmlUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const geojson = await parseKml(file);
        console.log("KML Parsed:", geojson);
        setGeometry(geojson); // Store main polygon
        setIsGenerated(false);
        setGeneratedMission(null);
        e.target.value = null; // Reset input
      } catch (err) {
        alert("Failed to parse KML: " + err.message);
        console.error(err);
      }
    }
  };

  const handleGenerate = () => {
    if (geometry) {
      console.log("Generating mission with:", { geometry, flightSettings });

      try {
        const mission = generateWaypoints(geometry, flightSettings);
        setGeneratedMission(mission);
        setIsGenerated(true);
      } catch (e) {
        console.error("Generation Error:", e);
        alert("Error generating waypoints: " + e.message);
      }
    }
  };

  const handleExport = () => {
    if (generatedMission) {
      exportToKmz(generatedMission, "dji-mission.kmz");
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row bg-black text-white overflow-hidden">
      <Sidebar
        onKmlUpload={handleKmlUpload}
        geometry={geometry}
        flightSettings={flightSettings}
        onSettingsChange={handleSettingsChange}
        onGenerate={handleGenerate}
        onExport={handleExport}
        isGenerated={isGenerated}
      />

      <div className="flex-1 h-2/3 md:h-full relative z-10">
        <MapComponent
          onCreated={handleCreated}
          onDeleted={handleDeleted}
          onEdited={handleEdited}
          mission={generatedMission}
        />
      </div>
    </div>
  );
}

export default App;
