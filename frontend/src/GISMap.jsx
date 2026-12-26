
import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  ZoomControl,
  GeoJSON,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import {
  MapPin,
  Layers,
  Info,
  Navigation,
  X,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import "./GISMap.css";

// Automatically zoom to Himachal Pradesh
function FitDistricts({ data }) {
  const map = useMap();

  useEffect(() => {
    if (!data || !data.features?.length) return;

    const bounds = L.geoJSON(data).getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [25, 25],
        maxZoom: 8,
      });
    }
  }, [data, map]);

  return null;
}

export default function GISMap() {
  const [districtData, setDistrictData] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load district GeoJSON
  useEffect(() => {
    let cancelled = false;

    async function loadDistricts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/data/hp_districts.geojson");

        if (!response.ok) {
          throw new Error(
            `District data loading failed: HTTP ${response.status}`
          );
        }

        const data = await response.json();

        if (
          data.type !== "FeatureCollection" ||
          !Array.isArray(data.features)
        ) {
          throw new Error("Invalid GeoJSON FeatureCollection.");
        }

        if (!cancelled) {
          setDistrictData(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    loadDistricts();

    return () => {
      cancelled = true;
    };
  }, []);

  // District polygon styling
  const districtStyle = (feature) => {
    const name = feature.properties?.dtname;
    const selected = selectedDistrict === name;

    return {
      color: selected ? "#f59e0b" : "#1769d2",
      weight: selected ? 4 : 2,
      opacity: 1,
      fillColor: selected ? "#fbbf24" : "#3b82f6",
      fillOpacity: selected ? 0.4 : 0.16,
    };
  };

  // District names and interactions
  const onEachDistrict = (feature, layer) => {
    const name =
      feature.properties?.dtname ||
      feature.properties?.DISTRICT ||
      "Unknown District";

    // Permanent district name
    layer.bindTooltip(name, {
      permanent: true,
      direction: "center",
      className: "district-name-label",
      opacity: 1,
    });

    layer.on({
      mouseover: (event) => {
        event.target.setStyle({
          weight: 4,
          color: "#f59e0b",
          fillOpacity: 0.4,
        });

        event.target.bringToFront();
      },

      mouseout: (event) => {
        event.target.setStyle(districtStyle(feature));
      },

      click: () => {
        setSelectedDistrict(name);
      },
    });
  };

  const districtCount = districtData?.features?.length || 0;

  return (
    <div className="gis-page">

      {/* Page heading */}
      <div className="gis-heading">
        <div>
          <span className="gis-eyebrow">
            GEOSPATIAL INTELLIGENCE
          </span>

          <h2>Live Map & GIS</h2>

          <p>
            Geographical overview of Himachal Pradesh emergency
            infrastructure.
          </p>
        </div>

        <div className="gis-location">
          <MapPin size={16} />
          Himachal Pradesh, India
        </div>
      </div>

      {/* Statistics */}
      <div className="gis-info-grid">

        <div className="gis-info-card">
          <MapPin />
          <div>
            <strong>{districtCount || "—"}</strong>
            <span>Districts loaded</span>
          </div>
        </div>

        <div className="gis-info-card">
          <Navigation />
          <div>
            <strong>—</strong>
            <span>Ambulance locations</span>
          </div>
        </div>

        <div className="gis-info-card">
          <Layers />
          <div>
            <strong>—</strong>
            <span>Hospital locations</span>
          </div>
        </div>

      </div>

      {/* Map panel */}
      <div className="map-panel">

        <div className="map-panel-heading">
          <div>
            <h3>Himachal Pradesh — Geographic View</h3>

            <p>
              District boundaries and OpenStreetMap geographic layer
            </p>
          </div>

          <span className="map-status">
            <span />
            {loading
              ? "Loading districts..."
              : error
                ? "District data error"
                : `${districtCount} districts available`}
          </span>
        </div>

        {/* Map */}
        <div className="map-wrapper">

          <MapContainer
            center={[31.8, 77.2]}
            zoom={7}
            minZoom={5}
            maxZoom={18}
            scrollWheelZoom={true}
            zoomControl={false}
            className="hp-map"
          >

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ZoomControl position="bottomright" />

            {districtData && (
              <>
                <GeoJSON
                  data={districtData}
                  style={districtStyle}
                  onEachFeature={onEachDistrict}
                />

                <FitDistricts data={districtData} />
              </>
            )}

          </MapContainer>

          {/* Map location label */}
          <div className="map-overlay-label">
            <MapPin size={15} />
            Himachal Pradesh
          </div>

          {/* Selected district details */}
          {selectedDistrict && (
            <div className="district-popup">

              <button
                className="district-close"
                onClick={() => setSelectedDistrict(null)}
                aria-label="Close district information"
              >
                <X size={17} />
              </button>

              <span className="gis-eyebrow">
                SELECTED DISTRICT
              </span>

              <h3>{selectedDistrict}</h3>

              <p>Himachal Pradesh, India</p>

              <div className="district-detail">
                <strong>Geographic information</strong>
                <small>
                  District boundary loaded successfully.
                </small>
              </div>

              <div className="district-detail">
                <strong>Hospitals and ambulances</strong>
                <small>
                  Verified location data integration pending.
                </small>
              </div>

            </div>
          )}

          {/* Loading message */}
          {loading && (
            <div className="map-message">
              Loading Himachal Pradesh districts...
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="map-message map-error">
              {error}
            </div>
          )}

        </div>

        {/* Map legend */}
        <div className="map-legend">

          <span>
            <i className="legend-blue" />
            District boundaries
          </span>

          <span>
            <i className="legend-red" />
            Ambulances — pending data
          </span>

          <span>
            <i className="legend-orange" />
            Accident points — pending data
          </span>

        </div>

      </div>

      {/* Information note */}
      <div className="gis-note">
        <Info size={18} />

        <div>
          <strong>District geographic layer</strong>

          <p>
            {loading
              ? "Loading district boundaries."
              : error
                ? "District data could not be loaded. Check the GeoJSON file."
                : `${districtCount} district polygons loaded successfully. Hospital, ambulance and accident markers will be added after verified geographic datasets are integrated.`}
          </p>
        </div>
      </div>

    </div>
  );
}
