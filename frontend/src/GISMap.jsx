import { useEffect, useRef, useState } from "react";

import {
  MapContainer,
  TileLayer,
  ZoomControl,
  GeoJSON,
  CircleMarker,
  Popup,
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

// Fit map to Himachal Pradesh district boundaries
function FitDistricts({ data }) {
  const map = useMap();

  useEffect(() => {
    if (!data?.features?.length) return;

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

// Determine marker appearance using actual GeoJSON properties
function getHospitalMarkerStyle(properties = {}) {
  if (properties.rejected_candidate === true) {
    return {
      color: "#b91c1c",
      fillColor: "#ef4444",
    };
  }

  if (properties.coordinate_conflict === true) {
    return {
      color: "#c2410c",
      fillColor: "#f97316",
    };
  }

  if (properties.field_verified === true) {
    return {
      color: "#166534",
      fillColor: "#22c55e",
    };
  }

  if (
    String(properties.review_status || "").includes(
      "user_map_pin_confirmed"
    )
  ) {
    return {
      color: "#047857",
      fillColor: "#10b981",
    };
  }

  return {
    color: "#1d4ed8",
    fillColor: "#3b82f6",
  };
}

export default function GISMap() {
  const [districtData, setDistrictData] = useState(null);
  const [hospitalData, setHospitalData] = useState(null);

  const [selectedDistrict, setSelectedDistrict] = useState(null);

  const [loading, setLoading] = useState(true);
  const [hospitalLoading, setHospitalLoading] = useState(true);

  const [error, setError] = useState("");
  const [hospitalError, setHospitalError] = useState("");

  const geoJsonRef = useRef(null);

  // Load district boundaries
  useEffect(() => {
    let cancelled = false;

    async function loadDistricts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/data/hp_districts.geojson");

        if (!response.ok) {
          throw new Error(`District data HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.features)) {
          throw new Error("Invalid district GeoJSON file.");
        }

        if (!cancelled) {
          setDistrictData(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDistricts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load statewide hospital candidate coordinates
  useEffect(() => {
    let cancelled = false;

    async function loadHospitals() {
      try {
        setHospitalLoading(true);
        setHospitalError("");

        const response = await fetch(
          "/data/hp_hospitals_all_candidates.geojson"
        );

        if (!response.ok) {
          throw new Error(
            `Hospital candidate data HTTP error: ${response.status}`
          );
        }

        const data = await response.json();

        if (
          data.type !== "FeatureCollection" ||
          !Array.isArray(data.features)
        ) {
          throw new Error("Invalid hospital candidate GeoJSON file.");
        }

        if (!cancelled) {
          setHospitalData(data);
        }
      } catch (err) {
        if (!cancelled) {
          setHospitalError(err.message);
        }
      } finally {
        if (!cancelled) {
          setHospitalLoading(false);
        }
      }
    }

    loadHospitals();

    return () => {
      cancelled = true;
    };
  }, []);

  // District polygon appearance
  const getDistrictStyle = (feature) => {
    const name =
      feature.properties?.dtname ||
      feature.properties?.DISTRICT;

    const selected = selectedDistrict === name;

    return {
      color: selected ? "#f59e0b" : "#1769d2",
      weight: selected ? 4 : 2,
      opacity: 1,
      fillColor: selected ? "#fbbf24" : "#3b82f6",
      fillOpacity: selected ? 0.42 : 0.13,
    };
  };

  // Update selected district style
  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.setStyle(getDistrictStyle);
    }
  }, [selectedDistrict, districtData]);

  // District hover and click interactions
  const onEachDistrict = (feature, layer) => {
    const name =
      feature.properties?.dtname ||
      feature.properties?.DISTRICT ||
      "Unknown District";

    layer.bindTooltip(name, {
      sticky: true,
      direction: "top",
      className: "district-tooltip",
    });

    layer.on({
      mouseover: (event) => {
        event.target.setStyle({
          weight: 4,
          color: "#f59e0b",
          fillOpacity: 0.35,
        });

        event.target.bringToFront();
      },

      mouseout: (event) => {
        event.target.setStyle(getDistrictStyle(feature));
      },

      click: () => {
        setSelectedDistrict(name);
      },
    });
  };

  const districtCount = districtData?.features?.length || 0;

  const hospitalFeatures = hospitalData?.features || [];

  const hospitalCoordinateCount = hospitalFeatures.length;

  const confirmedPinCount = hospitalFeatures.filter((feature) =>
    String(feature.properties?.review_status || "").includes(
      "user_map_pin_confirmed"
    )
  ).length;

  const verifiedCount = hospitalFeatures.filter(
    (feature) => feature.properties?.field_verified === true
  ).length;

  // Only display valid point features with numeric coordinates
  const validHospitalFeatures = hospitalFeatures.filter((feature) => {
    const coordinates = feature.geometry?.coordinates;

    return (
      feature.geometry?.type === "Point" &&
      Array.isArray(coordinates) &&
      coordinates.length >= 2 &&
      Number.isFinite(Number(coordinates[0])) &&
      Number.isFinite(Number(coordinates[1])) &&
      Number(coordinates[0]) >= 74 &&
      Number(coordinates[0]) <= 82 &&
      Number(coordinates[1]) >= 27 &&
      Number(coordinates[1]) <= 34
    );
  });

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
            Geographical overview of Himachal Pradesh emergency infrastructure.
          </p>
        </div>

        <div className="gis-location">
          <MapPin size={16} />
          Himachal Pradesh, India
        </div>
      </div>

      {/* Map statistics */}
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
            <strong>
              {hospitalLoading ? "..." : validHospitalFeatures.length}
            </strong>
            <span>Hospital coordinate candidates</span>
          </div>
        </div>

      </div>

      {/* Map panel */}
      <div className="map-panel">

        <div className="map-panel-heading">
          <div>
            <h3>Himachal Pradesh — Geographic View</h3>

            <p>
              Interactive district boundaries and hospital coordinate candidates
            </p>
          </div>

          <span
            className={`map-status ${
              error || hospitalError ? "status-error" : ""
            }`}
          >
            <span />

            {loading
              ? "Loading districts..."
              : error
                ? "District data failed"
                : hospitalLoading
                  ? "Loading hospital candidates..."
                  : hospitalError
                    ? "Hospital data failed"
                    : `${districtCount} districts · ${validHospitalFeatures.length} candidate markers`}
          </span>
        </div>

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

            {/* District polygons */}
            {districtData && (
              <>
                <GeoJSON
                  ref={geoJsonRef}
                  data={districtData}
                  style={getDistrictStyle}
                  onEachFeature={onEachDistrict}
                />

                <FitDistricts data={districtData} />
              </>
            )}

            {/* Hospital candidate markers */}
            {validHospitalFeatures.map((feature, index) => {
              const properties = feature.properties || {};

              const longitude = Number(feature.geometry.coordinates[0]);
              const latitude = Number(feature.geometry.coordinates[1]);

              const markerStyle = getHospitalMarkerStyle(properties);

              return (
                <CircleMarker
                  key={`${properties.hospital_id || "hospital"}-${index}`}
                  center={[latitude, longitude]}
                  radius={properties.field_verified ? 8 : 7}
                  pathOptions={{
                    color: markerStyle.color,
                    fillColor: markerStyle.fillColor,
                    fillOpacity: 0.9,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div style={{ minWidth: "220px" }}>
                      <strong>
                        {properties.hospital_name || "Unnamed hospital"}
                      </strong>

                      <p>
                        <b>District:</b>{" "}
                        {properties.district || "Not available"}
                      </p>

                      <p>
                        <b>Hospital ID:</b>{" "}
                        {properties.hospital_id || "Not available"}
                      </p>

                      <p>
                        <b>Review status:</b>{" "}
                        {properties.review_status || "Not recorded"}
                      </p>

                      <p>
                        <b>Final verification:</b>{" "}
                        {properties.final_verification_status || "Pending"}
                      </p>

                      <p>
                        <b>Address:</b>{" "}
                        {properties.address || "Not available"}
                      </p>

                      <p>
                        <b>Field verified:</b>{" "}
                        {properties.field_verified === true ? "Yes" : "No"}
                      </p>

                      <p>
                        <b>Coordinates:</b>{" "}
                        {latitude.toFixed(6)}, {longitude.toFixed(6)}
                      </p>

                      {properties.evidence_url && (
                        <p>
                          <a
                            href={properties.evidence_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View evidence source
                          </a>
                        </p>
                      )}

                      <small>
                        Candidate location. Do not treat as operationally
                        verified until independent field verification is complete.
                      </small>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}

          </MapContainer>

          {/* Map label */}
          <div className="map-overlay-label">
            <MapPin size={15} />
            Himachal Pradesh
          </div>

          {/* Selected district panel */}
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
                <span>Hospitals</span>
                <strong>Pending verification</strong>
              </div>

              <div className="district-detail">
                <span>Ambulances</span>
                <strong>Pending data</strong>
              </div>

              <small>
                District-specific verified hospital and ambulance records
                will be integrated after data reconciliation.
              </small>

            </div>
          )}

          {loading && (
            <div className="map-message">
              Loading Himachal Pradesh districts...
            </div>
          )}

          {error && (
            <div className="map-message map-error">
              {error}
            </div>
          )}

          {hospitalError && (
            <div className="map-message map-error">
              {hospitalError}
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
            <i style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#3b82f6",
              marginRight: "6px"
            }} />
            Other candidates
          </span>

          <span>
            <i style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#10b981",
              marginRight: "6px"
            }} />
            User-confirmed map pins*
          </span>

          <span>
            <i style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#f97316",
              marginRight: "6px"
            }} />
            Coordinate conflicts
          </span>

          <span>
            <i style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: "#ef4444",
              marginRight: "6px"
            }} />
            Rejected candidates
          </span>

        </div>

        <p style={{
          padding: "0 18px 12px",
          fontSize: "12px",
          color: "#64748b"
        }}>
          * User-confirmed pins are still pending independent field verification.
          Green field-verified markers will appear only when that status is true.
        </p>

      </div>

      {/* Information note */}
      <div className="gis-note">
        <Info size={18} />

        <div>
          <strong>Hospital coordinate candidate layer</strong>

          <p>
            {loading || hospitalLoading
              ? "Loading geographic datasets."
              : error || hospitalError
                ? "One or more geographic datasets could not be loaded. Check the data files."
                : `${districtCount} district polygons and ${validHospitalFeatures.length} hospital coordinate candidates loaded. ${confirmedPinCount} user-confirmed map pins and ${verifiedCount} field-verified records. Candidate coordinates are not automatically verified hospital locations.`}
          </p>
        </div>
      </div>

    </div>
  );
}
