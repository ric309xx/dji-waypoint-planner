import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';

const EditControl = ({ onCreated, onDeleted, onEdited, draw }) => {
    const map = useMap();
    const drawnItemsRef = useRef(new L.FeatureGroup());

    useEffect(() => {
        if (!map) return;

        const drawnItems = drawnItemsRef.current;
        map.addLayer(drawnItems);

        // Initialize Draw Control with options
        const options = {
            edit: {
                featureGroup: drawnItems
            },
            draw: draw || {}
        };

        const drawControl = new L.Control.Draw(options);
        map.addControl(drawControl);

        // Event Handlers
        const handleCreated = (e) => {
            const layer = e.layer;
            drawnItems.addLayer(layer);
            if (onCreated) onCreated(e);
        };

        const handleDeleted = (e) => {
            if (onDeleted) onDeleted(e);
        };

        const handleEdited = (e) => {
            if (onEdited) onEdited(e);
        };

        map.on(L.Draw.Event.CREATED, handleCreated);
        map.on(L.Draw.Event.DELETED, handleDeleted);
        map.on(L.Draw.Event.EDITED, handleEdited);

        return () => {
            map.removeControl(drawControl);
            map.removeLayer(drawnItems);
            map.off(L.Draw.Event.CREATED, handleCreated);
            map.off(L.Draw.Event.DELETED, handleDeleted);
            map.off(L.Draw.Event.EDITED, handleEdited);
        };
    }, [map]); // Runs once on map load

    return null;
};

export default EditControl;
