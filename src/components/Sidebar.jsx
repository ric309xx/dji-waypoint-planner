import React from 'react';
import { Upload, Settings, Plane, Download } from 'lucide-react';

const Sidebar = ({ onKmlUpload, geometry, flightSettings, onSettingsChange, onGenerate, onExport, isGenerated }) => {
    return (
        <div className="w-full md:w-80 h-1/3 md:h-full bg-gray-900 border-r border-gray-800 p-4 shrink-0 flex flex-col z-20 overflow-y-auto">
            <div className="flex items-center space-x-2 mb-6">
                <Plane className="text-blue-500" />
                <h1 className="text-xl font-bold text-white">DJI Planner</h1>
            </div>

            {/* Connection / Status */}
            <div className="mb-6 bg-gray-800 p-3 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Area</span>
                    <span className={`font-mono ${geometry ? "text-green-400" : "text-gray-500"}`}>
                        {geometry ? "DEFINED" : "EMPTY"}
                    </span>
                </div>
            </div>

            {/* KML Upload */}
            <div className="mb-6">
                <label className="flex items-center justify-center w-full h-12 px-4 transition bg-gray-800 border-2 border-gray-700 border-dashed rounded-lg appearance-none cursor-pointer hover:border-blue-500 hover:bg-gray-750 focus:outline-none group">
                    <span className="flex items-center space-x-2 group-hover:text-blue-400">
                        <Upload size={16} className="text-gray-400 group-hover:text-blue-400" />
                        <span className="text-sm font-medium text-gray-400 group-hover:text-blue-400">Import KML/KMZ</span>
                    </span>
                    <input type="file" name="file_upload" className="hidden" accept=".kml,.kmz" onChange={onKmlUpload} />
                    {/* Reset value to allow same file upload */}
                    {/* Note: In React, we handle this in the handler usually, or key */}
                </label>
            </div>

            {/* Flight Settings */}
            <div className="space-y-4 mb-8">
                <h2 className="flex items-center text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    <Settings size={12} className="mr-1" /> Flight Parameters
                </h2>

                {/* Altitude */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400">Altitude (m)</label>
                        <span className="text-xs text-blue-400">{flightSettings.altitude}m</span>
                    </div>
                    <input
                        type="range" min="20" max="200" step="5"
                        value={flightSettings.altitude}
                        onChange={(e) => onSettingsChange('altitude', parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </div>

                {/* Speed */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400">Speed (m/s)</label>
                        <span className="text-xs text-blue-400">{flightSettings.speed}m/s</span>
                    </div>
                    <input
                        type="range" min="1" max="15" step="0.5"
                        value={flightSettings.speed}
                        onChange={(e) => onSettingsChange('speed', parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </div>

                {/* Line Spacing */}
                <div>
                    <div className="flex justify-between mb-1">
                        <label className="text-xs text-gray-400">Line Spacing (m)</label>
                        <span className="text-xs text-blue-400">{flightSettings.spacing}m</span>
                    </div>
                    <input
                        type="range" min="5" max="100" step="1"
                        value={flightSettings.spacing}
                        onChange={(e) => onSettingsChange('spacing', parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-auto space-y-3">
                <button
                    onClick={onGenerate}
                    disabled={!geometry}
                    className={`w-full py-3 rounded-lg font-bold transition flex items-center justify-center space-x-2 ${geometry ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50' : 'bg-gray-800 text-gray-600 cursor-not-allowed'}`}
                >
                    <span>Generate Waypoints</span>
                </button>

                {isGenerated && (
                    <button
                        onClick={onExport}
                        className="w-full py-3 rounded-lg font-bold bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/50 flex items-center justify-center space-x-2"
                    >
                        <Download size={18} />
                        <span>Export KMZ</span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
