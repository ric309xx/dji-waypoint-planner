import React from 'react';
import { MapContainer, TileLayer, FeatureGroup, LayersControl, Polyline, CircleMarker } from 'react-leaflet';
import EditControl from './EditControl'; // Local implementation
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import L from 'leaflet';

// Fix for default marker icons missing in Leaflet + Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapComponent = ({ onCreated, onDeleted, onEdited, center = [23.5, 121], zoom = 8, mission }) => {

    const _onCreated = (e) => {
        const { layerType, layer } = e;
        if (layerType === 'polygon' || layerType === 'rectangle') {
            const geojson = layer.toGeoJSON();
            onCreated && onCreated(geojson, layer);
        }
    };

    const _onDeleted = (e) => {
        onDeleted && onDeleted(e);
    }

    const _onEdited = (e) => {
        onEdited && onEdited(e);
    }

    return (
        <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
            <LayersControl position="topright">
                <LayersControl.BaseLayer checked name="Google Hybrid">
                    <TileLayer
                        url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                        attribution='&copy; Google'
                    />
                </LayersControl.BaseLayer>
                <LayersControl.BaseLayer name="Google Satellite">
                    <TileLayer
                        url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
                        attribution='&copy; Google'
                    />
                </LayersControl.BaseLayer>
                <LayersControl.BaseLayer name="OpenStreetMap">
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                </LayersControl.BaseLayer>
            </LayersControl>

            {/* Custom EditControl */}
            <EditControl
                onCreated={_onCreated}
                onDeleted={_onDeleted}
                onEdited={_onEdited}
                draw={{
                    rectangle: true,
                    polygon: true,
                    circle: false,
                    circlemarker: false,
                    marker: false,
                    polyline: false,
                }}
            />

            {mission && mission.path && (
                <>
                    <Polyline
                        positions={mission.path.geometry.coordinates.map(p => [p[1], p[0]])}
                        color="#facc15"
                        weight={3}
                    />
                    {/* Start Point */}
                    {mission.path.geometry.coordinates.length > 0 && (
                        <CircleMarker center={[mission.path.geometry.coordinates[0][1], mission.path.geometry.coordinates[0][0]]} color="#22c55e" radius={6} fillOpacity={1}>
                        </CircleMarker>
                    )}
                    {/* End Point */}
                    {mission.path.geometry.coordinates.length > 0 && (
                        <CircleMarker center={[mission.path.geometry.coordinates[mission.path.geometry.coordinates.length - 1][1], mission.path.geometry.coordinates[mission.path.geometry.coordinates.length - 1][0]]} color="#ef4444" radius={6} fillOpacity={1}>
                        </CircleMarker>
                    )}
                </>
            )}
        </MapContainer>
    );
};

export default MapComponent;
