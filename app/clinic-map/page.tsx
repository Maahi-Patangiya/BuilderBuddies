"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { db } from "@/utils/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";

interface Clinic {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  openingHours: string;
  website: string;
}

export default function ClinicMapPage() {
  const router = useRouter();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "clinics"), (snapshot) => {
      setClinics(
        snapshot.docs.map((d) => ({
          id: d.id,
          name: d.data().name,
          address: d.data().address,
          lat: d.data().location.latitude,
          lng: d.data().location.longitude,
          phone: d.data().phone || "",
          openingHours: d.data().openingHours || "",
          website: d.data().website || "",
        }))
      );
    });
    return () => unsubscribe();
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F5F5F5",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          backgroundColor: "#1A56DB",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={() => router.push("/dashboard")}
            style={{
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: "28px",
            }}
          >
            🏠
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Image
              src="/logo.png"
              alt="Builder Buddies"
              width={60}
              height={60}
              priority
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <h1
                style={{
                  color: "white",
                  margin: 0,
                  fontSize: "22px",
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                Builder Buddies
              </h1>
              <p
                style={{
                  color: "rgba(255,255,255,0.8)",
                  margin: 0,
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                Clinic Map
              </p>
            </div>
          </div>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Map — fills remaining height */}
      <div style={{ position: "relative", height: "calc(100vh - 100px)" }}>
        <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}>
          <Map
            defaultCenter={{ lat: 1.3521, lng: 103.8198 }}
            defaultZoom={12}
            mapId={process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID}
            style={{ width: "100%", height: "100%" }}
          >
            {clinics.map((clinic) => (
              <AdvancedMarker
                key={clinic.id}
                position={{ lat: clinic.lat, lng: clinic.lng }}
                title={clinic.name}
                onClick={() => setSelectedClinic(clinic)}
              >
                <Pin
                  background="#1A56DB"
                  borderColor="#1A56DB"
                  glyphColor="white"
                />
              </AdvancedMarker>
            ))}
          </Map>
        </APIProvider>

        {/* Clinic info card — appears when a marker is clicked */}
        {selectedClinic && (
          <div
            style={{
              position: "absolute",
              bottom: "24px",
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: "white",
              borderRadius: "16px",
              padding: "20px 24px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
              width: "90%",
              maxWidth: "400px",
              zIndex: 10,
            }}
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedClinic(null)}
              style={{
                position: "absolute",
                top: "12px",
                right: "16px",
                background: "none",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
                color: "#666",
              }}
            >
              ✕
            </button>

            <h3
              style={{
                margin: "0 0 8px 0",
                fontSize: "16px",
                fontWeight: 800,
                color: "#1A56DB",
                paddingRight: "24px",
              }}
            >
              {selectedClinic.name}
            </h3>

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

            {selectedClinic.website && (
              <a
                href={selectedClinic.website}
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
          </div>
        )}
      </div>
    </div>  
  );
}