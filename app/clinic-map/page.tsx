"use client";

import { useEffect, useState, useCallback, useRef, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { db, auth } from "@/utils/firebase";
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  MapMouseEvent,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";

interface Clinic {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  openingHours: string;
  links?: {
    website?: string;
    appointment?: string;
    googleMaps?: string;
    whatsapp?: string;
  };
  distance?: number;
}

interface SavedLocation {
  id: string;
  label: string;
  lat: number;
  lng: number;
  distance?: number;
}

interface PlaceSuggestion {
  placePrediction: {
    placeId: string;
    text: { text: string };
  };
}

const InputStyle = {
  padding: "10px 14px",
  borderRadius: "8px",
  border: "2px solid #E5E7EB",
  fontSize: "14px",
  width: "100%", 
  outline: "none",
  };
const primaryButton = {
  backgroundColor:"#1A56DB",
  color:"white",
  padding:"10px",
  borderRadius:"8px",
  border:"none",
  fontWeight:700,
  cursor:"pointer"
  }

function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
}

// ── Autocomplete input component (uses Places API internally) ──────────────
function PlacesAutocompleteInput({
  placeholder,
  onPlaceSelect,
  inputStyle,
  className,
}: {
  placeholder: string;
  onPlaceSelect: (lat: number, lng: number, address: string) => void;
  inputStyle?: React.CSSProperties;
  className?: string;
}) {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const placesLib = useMapsLibrary("places");
  const autocompleteSession = useRef<any>(null);

  useEffect(() => {
    if (!placesLib) return;
    autocompleteSession.current = new (placesLib as any).AutocompleteSessionToken();
  }, [placesLib]);

  async function fetchSuggestions(input: string) {
    if (!input.trim() || !placesLib) { setSuggestions([]); return; }
    try {
      const { AutocompleteSuggestion } = placesLib as any;
      const { suggestions: results } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input,
        sessionToken: autocompleteSession.current,
        locationBias: { center: { lat: 1.3521, lng: 103.8198 }, radius: 50000 }, // bias to Singapore
      });
      setSuggestions(results || []);
    } catch (err) {
      console.error("Autocomplete error:", err);
    }
  }

  async function handleSelectSuggestion(suggestion: PlaceSuggestion) {
    try {
      const { Place } = placesLib as any;
      const place = new Place({ id: suggestion.placePrediction.placeId });
      await place.fetchFields({ fields: ["location", "formattedAddress", "displayName"] });
      const lat = place.location.lat();
      const lng = place.location.lng();
      const address = place.formattedAddress || suggestion.placePrediction.text.text;
      setInputValue(address);
      setSuggestions([]);
      onPlaceSelect(lat, lng, address);
    } catch (err) {
      console.error("Place fetch error:", err);
    }
  }

  return (
    <div style={{ position: "relative" }}>
      <input
        type="text"
        className={className}
        placeholder={placeholder}
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          fetchSuggestions(e.target.value);
        }}
        style={inputStyle}
      />
      {suggestions.length > 0 && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
          zIndex: 50,
          overflow: "hidden",
        }}>
          {suggestions.map((s, i) => (
            <div
              key={i}
              onClick={() => handleSelectSuggestion(s)}
              style={{
                padding: "10px 14px",
                fontSize: "13px",
                cursor: "pointer",
                borderBottom: i < suggestions.length - 1 ? "1px solid #F3F4F6" : "none",
                color: "#1a1a1a",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#EEF2FF")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
            >
              📍 {s.placePrediction.text.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main map component (inside APIProvider so hooks work) ──────────────────
function MapContent({
  clinics,
  savedLocations,
  selectedClinic,
  setSelectedClinic,
  userLocation,
  mapCenter,
  pendingPin,
  setPendingPin,
  pendingLabel,
  setPendingLabel,
  handleSaveLocation,
  handleDeleteSaved,
  handleSaveCurrentLocation,
  handleDeleteClinic,
  handleAddClinic,
  isAdmin,
  isMobile,
  sidebarOpen,
  setSidebarOpen,
  activeTab,
  setActiveTab,
  setMapCenter,
  setDistanceOrigin,
  distanceOrigin
}: any) {

function MapController({ center }: { center: {lat:number; lng:number} }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
  }, [center, map]);

  return null;
}

  const handleMapClick = useCallback((e: MapMouseEvent) => {
    if (!e.detail.latLng) return;
    setPendingPin({ lat: e.detail.latLng.lat, lng: e.detail.latLng.lng });
    setPendingLabel("");
  }, [setPendingPin, setPendingLabel]);

  // ── Admin clinic form state ──
  const [clinicForm, setClinicForm] = useState({
    name: "", address: "", phone: "", openingHours: "", website: "",
    lat: null as number | null, lng: null as number | null,
  });
  const [clinicFormError, setClinicFormError] = useState("");

  function handleClinicPlaceSelect(lat: number, lng: number, address: string) {
    setClinicForm((prev) => ({ ...prev, address, lat, lng }));
  }

  async function handleSubmitClinic() {
    if (!clinicForm.name.trim() || !clinicForm.lat || !clinicForm.lng) {
      setClinicFormError("Please enter a clinic name and select an address from the suggestions.");
      return;
    }
    setClinicFormError("");
    await handleAddClinic(clinicForm);
    setClinicForm({ name: "", address: "", phone: "", openingHours: "", website: "", lat: null, lng: null });
  }

  // ── Saved location search state ──
  const [searchedLocation, setSearchedLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [searchLabel, setSearchLabel] = useState("");
  const [distanceSearch, setDistanceSearch] = useState<{
  lat:number;
  lng:number;
  address:string;
} | null>(null);

  function handleSavedPlaceSelect(lat: number, lng: number, address: string) {
    setSearchedLocation({ lat, lng, address });
    setSearchLabel("");
    setMapCenter({ lat, lng });
  }

  async function handleSaveSearchedLocation() {
    if (!searchedLocation || !searchLabel.trim()) return;
    await handleSaveLocation(searchedLocation.lat, searchedLocation.lng, searchLabel);
    setSearchedLocation(null);
    setSearchLabel("");
  }

  const sidebarContent = (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, overflow: "hidden" }}>
      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "2px solid #EEF2FF", flexShrink: 0 }}>
        {([
          { key: "clinics", label: "🏥 Clinics" },
          { key: "saved", label: "📌 My Places" },
          ...(isAdmin ? [{ key: "manage", label: "⚙️ Manage" }] : []),
        ] as { key: string; label: string }[]).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              padding: "12px 6px",
              border: "none",
              backgroundColor: activeTab === tab.key ? "#1A56DB" : "transparent",
              color: activeTab === tab.key ? "white" : "#666",
              fontWeight: 700,
              fontSize: "12px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Clinics tab ── */}
      {activeTab === "clinics" && (
        <div style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          padding:"12px"
        }}>

          <div style={{
            backgroundColor:"white",
            borderRadius:"12px",
            padding:"14px",
            marginBottom:"12px",
            boxShadow:"0 2px 6px rgba(0,0,0,0.06)"
          }}>

            <p style={{ margin: "0 0 8px 0", fontWeight: 700, fontSize: "13px", color: "#1a1a1a" }}>
              Measure distance from:
            </p>


            {/* Current location */}
            {userLocation && (
              <button
                onClick={() =>
                  setDistanceOrigin({
                    lat:userLocation.lat,
                    lng:userLocation.lng,
                    label:"Current location"
                  })
                }
                style={{
                  ...primaryButton,
                  width:"100%",
                  marginBottom:"8px",
                  fontSize:"13px"
                }}
                className="clinic-input"
              >
              Use Current Location
              </button>
            )}


            {/* Saved locations */}
            {savedLocations.length > 0 && (
              <select
                style={{
                  ...InputStyle,
                  marginBottom:"8px"
                }}
                color="#9CA3AF"
                value={distanceOrigin?.label || ""}
                onChange={(e)=>{

                  const loc = savedLocations.find(
                    (x: { label: string; })=>x.label===e.target.value
                  );

                  if(loc){
                    setDistanceOrigin({
                      lat:loc.lat,
                      lng:loc.lng,
                      label:loc.label
                    });
                  }

                }}
              >
                <option value="">
                  📌 Choose saved location
                </option>

                {savedLocations.map((loc: { id: Key | null | undefined; label: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | Iterable<ReactNode> | null | undefined; })=>(
                  <option key={loc.id}>
                    {loc.label}
                  </option>
                ))}
              </select>
            )}


            {/* Search */}
            <PlacesAutocompleteInput
              placeholder="🔍 Search location..."
              onPlaceSelect={(lat,lng,address)=>{

                setDistanceOrigin({
                  lat,
                  lng,
                  label:address
                });

                setMapCenter({
                  lat,
                  lng
                });

              }}
              inputStyle={InputStyle}
              className="clinic-input"
            />


            {distanceOrigin && (
              <p style={{
                fontSize:"12px",
                color:"#666",
                margin:"8px 0 0"
              }}>
                Measuring from: <b>{distanceOrigin.label}</b>
              </p>
            )}

          </div>
          {clinics.length === 0 && (
            <p style={{ color: "#999", fontSize: "13px", textAlign: "center", marginTop: "24px" }}>
              No clinics found.
            </p>
          )}
          {clinics.map((clinic: Clinic) => (
            <div
              key={clinic.id}
              onClick={() => {
                setSelectedClinic(clinic);
                setMapCenter({ lat: clinic.lat, lng: clinic.lng });
                if (isMobile) setSidebarOpen(false);
              }}
              style={{
                padding: "14px",
                marginBottom: "8px",
                backgroundColor: selectedClinic?.id === clinic.id ? "#EEF2FF" : "white",
                borderRadius: "12px",
                border: `2px solid ${selectedClinic?.id === clinic.id ? "#1A56DB" : "transparent"}`,
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                transition: "all 0.15s",
              }}
            >
              <p style={{ margin: "0 0 4px 0", fontWeight: 700, fontSize: "14px", color: "#1A56DB" }}>
                {clinic.name}
              </p>
              <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#666" }}>
                {clinic.address}
              </p>
              {clinic.distance !== undefined && (
                <span style={{
                  fontSize: "11px", backgroundColor: "#EEF2FF", color: "#1A56DB",
                  padding: "2px 8px", borderRadius: "20px", fontWeight: 600,
                }}>
                  {formatDistance(clinic.distance)} away
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── My Places tab ── */}
      {activeTab === "saved" && (
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "12px" }}>

          {/* Search by address */}
          <div style={{
            backgroundColor: "white", borderRadius: "12px",
            padding: "14px", marginBottom: "12px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
          }}>
            <p style={{ margin: "0 0 8px 0", fontWeight: 700, fontSize: "13px", color: "#1a1a1a" }}>
              🔍 Search an address
            </p>
            <PlacesAutocompleteInput
              placeholder="Type an address..."
              onPlaceSelect={handleSavedPlaceSelect}
              className="clinic-input"
            />
            {searchedLocation && (
              <div style={{ marginTop: "10px" }}>
                <p style={{ margin: "0 0 6px 0", fontSize: "12px", color: "#666" }}>
                  📍 {searchedLocation.address}
                </p>
                <input
                  type="text"
                  placeholder="Name this place (e.g. Home, Work)"
                  className="clinic-input"
                  value={searchLabel}
                  onChange={(e) => setSearchLabel(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveSearchedLocation()}
                  style={InputStyle}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={handleSaveSearchedLocation} style={{
                    flex: 1, padding: "8px", backgroundColor: "#1A56DB",
                    color: "white", border: "none", borderRadius: "8px",
                    fontWeight: 700, fontSize: "13px", cursor: "pointer",
                  }}>
                    Save
                  </button>
                  <button onClick={() => setSearchedLocation(null)} style={{
                    flex: 1, padding: "8px", backgroundColor: "#F3F4F6",
                    color: "#666", border: "none", borderRadius: "8px",
                    fontWeight: 700, fontSize: "13px", cursor: "pointer",
                  }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Save current GPS location */}
          {userLocation && (
            <button onClick={handleSaveCurrentLocation} style={{
              width: "100%", padding: "10px", marginBottom: "12px",
              backgroundColor: "#F59E0B", color: "white", border: "none",
              borderRadius: "10px", fontWeight: 700, fontSize: "13px", cursor: "pointer",
            }}>
              + Save My Current Location
            </button>
          )}

          <p style={{ fontSize: "12px", color: "#999", marginBottom: "8px", textAlign: "center" }}>
            Or tap anywhere on the map to pin a location
          </p>

          {savedLocations.length === 0 && (
            <p style={{ color: "#999", fontSize: "13px", textAlign: "center", marginTop: "12px" }}>
              No saved places yet.
            </p>
          )}

          {savedLocations.map((loc: SavedLocation) => (
            <div key={loc.id} style={{
              padding: "14px", marginBottom: "8px", backgroundColor: "white",
              borderRadius: "12px", border: "2px solid transparent",
              boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              cursor: "pointer",
            }}
              onClick={() => {
                setMapCenter({ lat: loc.lat, lng: loc.lng });
                if (isMobile) setSidebarOpen(false);
              }}
            >
              <div>
                <p style={{ margin: "0 0 4px 0", fontWeight: 700, fontSize: "14px", color: "#1a1a1a" }}>
                  📌 {loc.label}
                </p>
                {loc.distance !== undefined && (
                  <span style={{
                    fontSize: "11px", backgroundColor: "#FEF3C7", color: "#92400E",
                    padding: "2px 8px", borderRadius: "20px", fontWeight: 600,
                  }}>
                    {formatDistance(loc.distance)} away
                  </span>
                )}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleDeleteSaved(loc.id); }}
                style={{ background: "none", border: "none", fontSize: "16px", cursor: "pointer", color: "#EF4444" }}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Admin Manage tab ── */}
      {activeTab === "manage" && isAdmin && (
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "12px" }}>
          <p style={{ fontWeight: 800, fontSize: "15px", color: "#1a1a1a", marginBottom: "12px" }}>
            Add New Clinic
          </p>

          <div style={{
            backgroundColor: "white", borderRadius: "12px",
            padding: "16px", marginBottom: "16px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
            display: "flex", flexDirection: "column", gap: "10px",
          }}>
            <input
              type="text"
              placeholder="Clinic name *"
              className="clinic-input"
              value={clinicForm.name}
              onChange={(e) => setClinicForm((p: typeof clinicForm) => ({ ...p, name: e.target.value }))}
              style={InputStyle}
            />

            <PlacesAutocompleteInput
              placeholder="Search address *"
              onPlaceSelect={handleClinicPlaceSelect}
              className="clinic-input"
              inputStyle={InputStyle}
            />

            {clinicForm.address && (
              <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                📍 {clinicForm.address}
              </p>
            )}

            <input
              type="text"
              placeholder="Phone number"
              className="clinic-input"
              value={clinicForm.phone}
              onChange={(e) => setClinicForm((p: typeof clinicForm) => ({ ...p, phone: e.target.value }))}
              style={InputStyle}
            />

            <input
              type="text"
              placeholder="Opening hours"
              className="clinic-input"
              value={clinicForm.openingHours}
              onChange={(e) => setClinicForm((p: typeof clinicForm) => ({ ...p, openingHours: e.target.value }))}
              style={InputStyle}
            />

            <input
              type="text"
              placeholder="Website URL"
              className="clinic-input"
              value={clinicForm.website}
              onChange={(e) => setClinicForm((p: typeof clinicForm) => ({ ...p, website: e.target.value }))}
              style={InputStyle}
            />

            {clinicFormError && (
              <p style={{ margin: 0, fontSize: "12px", color: "#EF4444" }}>
                {clinicFormError}
              </p>
            )}

            <button onClick={handleSubmitClinic} style={primaryButton}>
              Add Clinic
            </button>
          </div>

          {/* Existing clinics list with delete */}
          <p style={{ fontWeight: 800, fontSize: "15px", color: "#1a1a1a", marginBottom: "12px" }}>
            Existing Clinics
          </p>
          {clinics.map((clinic: Clinic) => (
            <div key={clinic.id} style={{
              padding: "14px", marginBottom: "8px", backgroundColor: "white",
              borderRadius: "12px", boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div>
                <p style={{ margin: "0 0 4px 0", fontWeight: 700, fontSize: "14px", color: "#1A56DB" }}>
                  {clinic.name}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                  {clinic.address}
                </p>
              </div>
              <button
                onClick={() => handleDeleteClinic(clinic.id)}
                style={{ background: "none", border: "none", fontSize: "16px", cursor: "pointer", color: "#EF4444" }}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Sidebar */}
      {(!isMobile || sidebarOpen) && (
        <div style={{
          width: isMobile ? "100%" : "320px",
          height: isMobile ? "60%" : "100%",
          minHeight: 0, 
          overflow: "hidden",
          backgroundColor: "#F8F9FF",
          borderRight: "1px solid #E5E7EB",
          display: "flex",
          flexDirection: "column",
          position: isMobile ? "absolute" : "relative",
          bottom: isMobile ? 0 : "auto",
          left: 0,
          zIndex: isMobile ? 20 : 1,
          boxShadow: isMobile ? "0 -4px 20px rgba(0,0,0,0.15)" : "none",
          borderRadius: isMobile ? "20px 20px 0 0" : "0",
        }}>
          {sidebarContent}
        </div>
      )}

      {/* Map */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <Map
          defaultCenter={mapCenter}
          defaultZoom={13}
          mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID}
          style={{ width: "100%", height: "100%" }}
          onClick={handleMapClick}
        >
          <MapController center={mapCenter} />
          {userLocation && (
            <AdvancedMarker position={userLocation} title="Your location">
              <div style={{
                width: "16px", height: "16px", backgroundColor: "#4285F4",
                border: "3px solid white", borderRadius: "50%",
                boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              }} />
            </AdvancedMarker>
          )}

          {clinics.map((clinic: Clinic) => (
            <AdvancedMarker
              key={clinic.id}
              position={{ lat: clinic.lat, lng: clinic.lng }}
              title={clinic.name}
              onClick={() => setSelectedClinic(clinic)}
            >
              <Pin background="#1A56DB" borderColor="#1A56DB" glyphColor="white" />
            </AdvancedMarker>
          ))}

          {savedLocations.map((loc: SavedLocation) => (
            <AdvancedMarker key={loc.id} position={{ lat: loc.lat, lng: loc.lng }} title={loc.label}>
              <Pin background="#F59E0B" borderColor="#F59E0B" glyphColor="white" />
            </AdvancedMarker>
          ))}

          {pendingPin && (
            <AdvancedMarker position={pendingPin} title="New location">
              <Pin background="#9CA3AF" borderColor="#9CA3AF" glyphColor="white" />
            </AdvancedMarker>
          )}
        </Map>

        {/* Pending pin label prompt (from map click) */}
        {pendingPin && (
          <div style={{
            position: "absolute", top: "16px", left: "50%", transform: "translateX(-50%)",
            backgroundColor: "white", borderRadius: "12px", padding: "16px 20px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.15)", zIndex: 10,
            width: "90%", maxWidth: "320px",
            display: "flex", flexDirection: "column", gap: "10px",
          }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: "14px", color: "#1a1a1a" }}>
              📌 Name this location
            </p>
            <input
              type="text"
              placeholder="e.g. Home, Work, Dormitory"
              value={pendingLabel}
              onChange={(e) => setPendingLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSaveLocation(pendingPin.lat, pendingPin.lng, pendingLabel)}
              style={InputStyle}
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => handleSaveLocation(pendingPin.lat, pendingPin.lng, pendingLabel)}
                style={primaryButton}
              >
                Save
              </button>
              <button
                onClick={() => { setPendingPin(null); setPendingLabel(""); }}
                style={{
                  flex: 1, padding: "10px", backgroundColor: "#F3F4F6",
                  color: "#666", border: "none", borderRadius: "8px",
                  fontWeight: 700, fontSize: "13px", cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Clinic info card */}
        {selectedClinic && !pendingPin && (
          <div style={{
            position: "absolute", bottom: isMobile ? "calc(60% + 24px)" : "24px", left: "50%", transform: "translateX(-50%)",
            backgroundColor: "white", borderRadius: "16px", padding: "20px 24px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)", width: "90%", maxWidth: "400px", zIndex: 10,
          }}>
            <button
              onClick={() => setSelectedClinic(null)}
              style={{
                position: "absolute", top: "12px", right: "16px",
                background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: "#666",
              }}
            >
              ✕
            </button>
            <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", fontWeight: 800, color: "#1A56DB", paddingRight: "24px" }}>
              {selectedClinic.name}
            </h3>
            {selectedClinic.distance !== undefined && (
              <span style={{
                display: "inline-block", backgroundColor: "#EEF2FF", color: "#1A56DB",
                fontSize: "12px", fontWeight: 700, padding: "3px 10px",
                borderRadius: "20px", marginBottom: "10px",
              }}>
                📍 {formatDistance(selectedClinic.distance)} away
              </span>
            )}
            <p style={{ margin: "0 0 6px 0", fontSize: "14px", color: "#444" }}>
              📍 {selectedClinic.address}
            </p>
            {selectedClinic.phone && (
              <p style={{ margin: "0 0 6px 0", fontSize: "14px", color: "#444" }}>
                📞 {selectedClinic.phone}
              </p>
            )}
            {selectedClinic.openingHours && (
              <p style={{ margin: "0 0 6px 0", fontSize: "14px", color: "#444" }}>
                🕐 {selectedClinic.openingHours}
              </p>
            )}
            {selectedClinic.links?.website && (
              <a
                href={selectedClinic.links.website}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: "10px",
                  color: "white",
                  backgroundColor: "#1A56DB",
                  padding: "8px 20px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Visit Website
              </a>
            )}        
            {selectedClinic.links?.appointment && (
              <>
                <a
                  href={selectedClinic.links.appointment}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-block",
                    marginTop: "10px",
                    marginLeft: "8px",
                    color: "white",
                    backgroundColor: "#10B981",
                    padding: "8px 20px",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  Book Appointment
                </a>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

// ── Page wrapper ───────────────────────────────────────────────────────────
export default function ClinicMapPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 1.3521, lng: 103.8198 });
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("clinics");
  const [pendingPin, setPendingPin] = useState<{ lat: number; lng: number } | null>(null);
  const [pendingLabel, setPendingLabel] = useState("");
  const [distanceOrigin, setDistanceOrigin] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) { router.push("/login"); return; }
      setUserId(user.uid);
      const userDoc = await getDoc(doc(db, "users", user.uid));
      setIsAdmin(userDoc.data()?.accountType === "administrator");
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const current = {
          lat: coords.latitude,
          lng: coords.longitude,
          label: "Current location",
        };

        setUserLocation({
          lat: coords.latitude,
          lng: coords.longitude,
        });

        setDistanceOrigin(current);

        setMapCenter({
          lat: coords.latitude,
          lng: coords.longitude,
        });
      },
      (error) => {
        setLocationError(error.message);
      }
    );
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "clinics"), (snapshot) => {
      const raw = snapshot.docs.map((d) => ({
        id: d.id,
        name: d.data().name,
        address: d.data().address,
        lat: d.data().location.latitude,
        lng: d.data().location.longitude,
        phone: d.data().phone || "",
        openingHours: d.data().openingHours || "",
        links: d.data().links || {},
      }));
      if(distanceOrigin){

        setClinics(
          raw
            .map(c=>({
              ...c,
              distance:getDistanceKm(
                distanceOrigin.lat,
                distanceOrigin.lng,
                c.lat,
                c.lng
              )
            }))
            .sort((a,b)=>a.distance!-b.distance!)
        );

      }
      else {
        setClinics(raw);
      }
    });
    return () => unsubscribe();
  }, [distanceOrigin]);

  useEffect(() => {
    if (!userId) return;
    const unsubscribe = onSnapshot(collection(db, "users", userId, "savedLocations"), (snapshot) => {
      const raw = snapshot.docs.map((d) => ({
        id: d.id,
        label: d.data().label,
        lat: d.data().lat,
        lng: d.data().lng,
      }));
      if (userLocation) {
        setSavedLocations(raw.map((l) => ({
          ...l,
          distance: getDistanceKm(userLocation.lat, userLocation.lng, l.lat, l.lng),
        })).sort((a, b) => a.distance! - b.distance!));
      } else {
        setSavedLocations(raw);
      }
    });
    return () => unsubscribe();
  }, [userId, userLocation]);

  async function handleSaveLocation(lat: number, lng: number, label: string) {
    if (!label.trim() || !userId) return;
    try {
      await addDoc(collection(db, "users", userId, "savedLocations"), {
        label: label.trim(), lat, lng, createdAt: serverTimestamp(),
      });
      setPendingPin(null);
      setPendingLabel("");
    } catch (err) {
      console.error(err);
      alert("Failed to save location.");
    }
  }

  async function handleDeleteSaved(locationId: string) {
    if (!userId) return;
    try {
      await deleteDoc(doc(db, "users", userId, "savedLocations", locationId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete location.");
    }
  }

  async function handleSaveCurrentLocation() {
    if (!userLocation || !userId) return;
    const label = prompt("Name this location (e.g. Home, Work, Dormitory):");
    if (!label?.trim()) return;
    await handleSaveLocation(userLocation.lat, userLocation.lng, label);
  }

  async function handleAddClinic(form: {
    name: string; address: string; phone: string;
    openingHours: string; website: string; lat: number; lng: number;
  }) {
    try {
      const { GeoPoint } = await import("firebase/firestore");
      await addDoc(collection(db, "clinics"), {
        name: form.name.trim(),
        address: form.address,
        location: new GeoPoint(form.lat, form.lng),
        phone: form.phone.trim(),
        openingHours: form.openingHours.trim(),
        website: form.website.trim(),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
      alert("Failed to add clinic.");
    }
  }

  async function handleDeleteClinic(clinicId: string) {
    if (!confirm("Delete this clinic?")) return;
    try {
      await deleteDoc(doc(db, "clinics", clinicId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete clinic.");
    }
  }

  return (
    <div style={{
      height: "100vh", overflow:"hidden", backgroundColor: "#F5F5F5",
      fontFamily: "'Segoe UI', Arial, sans-serif", display: "flex", flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: "#1A56DB", padding: "16px 24px", display: "flex",
        alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={() => router.push("/dashboard")}
            style={{ backgroundColor: "transparent", border: "none", cursor: "pointer", fontSize: "28px" }}
          >
            🏠
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Image src="/logo.png" alt="Builder Buddies" width={60} height={60} priority />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <h1 style={{ color: "white", margin: 0, fontSize: "22px", fontWeight: 800, lineHeight: 1 }}>
                Builder Buddies
              </h1>
              <p style={{ color: "rgba(255,255,255,0.8)", margin: 0, fontSize: "12px", fontWeight: 600 }}>
                Clinic Map
              </p>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={primaryButton}
            >
              {sidebarOpen ? "✕ Close" : "☰ List"}
            </button>
          )}
          <LanguageSwitcher />
        </div>
      </div>

      {locationError && (
        <div style={{
          backgroundColor: "#FEF3C7", borderBottom: "1px solid #F59E0B",
          padding: "10px 24px", fontSize: "13px", color: "#92400E", textAlign: "center",
        }}>
          ⚠️ {locationError}
        </div>
      )}

      {/* Sidebar + Map */}
      <div style={{ display: "flex", flex: 1, position: "relative", overflow: "hidden", minHeight: 0 }}>
        <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}>
          <MapContent
            clinics={clinics}
            savedLocations={savedLocations}
            selectedClinic={selectedClinic}
            setSelectedClinic={setSelectedClinic}
            userLocation={userLocation}
            mapCenter={mapCenter}
            setMapCenter={setMapCenter}
            pendingPin={pendingPin}
            setPendingPin={setPendingPin}
            pendingLabel={pendingLabel}
            setPendingLabel={setPendingLabel}
            handleSaveLocation={handleSaveLocation}
            handleDeleteSaved={handleDeleteSaved}
            handleSaveCurrentLocation={handleSaveCurrentLocation}
            handleAddClinic={handleAddClinic}
            handleDeleteClinic={handleDeleteClinic}
            isAdmin={isAdmin}
            isMobile={isMobile}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            distanceOrigin={distanceOrigin}
            setDistanceOrigin={setDistanceOrigin}
          />
        </APIProvider>
      </div>
    </div>
  );
}