"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { styles } from "../../styles/sharedstyles";
import { useEffect, useState } from "react";


export default function ResourcePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const legalRef = useRef<HTMLDivElement>(null);
  const medicalRef = useRef<HTMLDivElement>(null);
  const socialRef = useRef<HTMLDivElement>(null);
  const [programmes, setProgrammes] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/scrape")
      .then((res) => res.json())
      .then((data) => setProgrammes(data))
      .catch(console.error);
  }, []);
  
  return(
  <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F5F5F5",
        fontFamily: "'Segoe UI', Arial, sans-serif",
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
                Resources
              </p>
            </div>
          </div>
        </div>
        <LanguageSwitcher />
      </div>    
<div //resources.title
  style={{
    width: "100%",
    maxWidth: "1200px",
    padding: "32px 24px",
    margin: "0 auto",
    boxSizing: "border-box",
  }}
>
  <h1
    style={{
      fontSize: "48px",
      fontWeight: 800,
      marginBottom: "32px",
    }}
  >
    {t("resources.title")}
  </h1>

  {/* Resource Icons */}
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      gap: "24px",
      marginBottom: "48px",
      flexWrap: "wrap",
    }}
  >
    <button
      onClick={() =>
        legalRef.current?.scrollIntoView({ behavior: "smooth" })
      }
      style={{
        border: "none",
        background: "#efefef",
        borderRadius: "24px",
        padding: "20px",
        cursor: "pointer",
        boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Image
        src="/legal.jpeg"
        alt="Legal"
        width={90}
        height={90}
      />

      <div
        style={{
          marginTop: "12px",
          fontWeight: 700,
          fontSize: "20px",
          color: "black",
        }}
      >
        {t("resources.legal")}
      </div>
    </button>

    <button
      onClick={() =>
        medicalRef.current?.scrollIntoView({ behavior: "smooth" })
      }
      style={{
        border: "none",
        background: "#efefef",
        borderRadius: "24px",
        padding: "20px",
        cursor: "pointer",
        boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Image
        src="/medical.jpeg"
        alt="Medical"
        width={90}
        height={90}
      />

      <div
        style={{
          marginTop: "12px",
          fontWeight: 700,
          fontSize: "20px",
          color: "black",
        }}
      >
        {t("resources.medical")}
      </div>
    </button>

    <button
      onClick={() =>
        socialRef.current?.scrollIntoView({ behavior: "smooth" })
      }
      style={{
        border: "none",
        background: "#efefef",
        borderRadius: "24px",
        padding: "20px",
        cursor: "pointer",
        boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Image
        src="/social.jpeg"
        alt="Social"
        width={90}
        height={90}
      />

      <div
        style={{
          marginTop: "12px",
          fontWeight: 700,
          fontSize: "20px",
          color: "black",
        }}
      >
        {t("resources.social")}
      </div>
    </button>
  </div>

  {/* Emergency Contacts */}
  <div
    style={{
      backgroundColor: "white",
      padding: "24px",
      borderRadius: "16px",
      marginBottom: "40px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    }}
  >
    <h2
      style={{
        color: "#1A56DB",
        marginTop: 0,
      }}
    >
      {t("resources.emergency")}
    </h2>

    <p><strong>Police:</strong> 999</p>
    <p><strong>Ambulance / Fire:</strong> 995</p>
    <p><strong>MOM Contact Centre:</strong> 6438 5122</p>
    <p><strong>Migrant Workers' Centre:</strong> 6536 2692</p>
    <p><strong>HOME Helpline:</strong> 1800 797 7000</p>
  </div>

  {/* LEGAL */}
  <div
    ref={legalRef}
    style={{
      width: "100%",
    }}
  >
    <h2 style={{ fontSize: "36px", marginBottom: "24px" }}>
      {t("resources.legal")}
    </h2>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.salaryIssues")}
    </h3>

    <p>
      {t("resources.salaryIssuesDescription")}
    </p>
    <p>
      Official information:{" "}
      <a href="https://www.mom.gov.sg/employment-practices/salary" target="_blank">
        Ministry of Manpower (MOM)
      </a>
    </p>

    <p> 
      Need help?{" "}
      <a href="https://www.mwc.org.sg" target="_blank">MWC</a>,{" "}
      <a href="https://www.home.org.sg" target="_blank">HOME</a>,{" "}
      <a href="https://twc2.org.sg" target="_blank">TWC2</a>
    </p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.leaveDays")}
    </h3>

    <p>{t("resources.leaveDaysDescription")}</p>

    <p>
      Official information:{" "}
      <a href="https://www.mom.gov.sg/employment-practices/leave" target="_blank">
        MOM Leave Entitlements
      </a>
    </p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.wica")}
    </h3>

   <p>
    {t("resources.wicaDescription")}
   </p>

    <p>
      Official information:{" "}
      <a href="https://www.mom.gov.sg/workplace-safety-and-health/work-injury-compensation" target="_blank">
        MOM WICA Guide
      </a>
    </p>

    <p>
      Need help?{" "}
      <a href="https://www.home.org.sg" target="_blank">HOME</a>,{" "}
      <a href="https://www.mwc.org.sg" target="_blank">MWC</a>,{" "}
      <a href="https://www.healthserve.org.sg" target="_blank">HealthServe</a>
    </p>
  </div>

  {/* MEDICAL */}
  <div ref={medicalRef} style={{ marginTop: "64px" }}>
    <h2 style={{ fontSize: "36px", marginBottom: "24px" }}>
      {t("resources.medical")}
    </h2>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.medicalInsurance")}
    </h3>

    <p>
      {t("resources.medicalInsuranceDescription")}
    </p>

    <p>
      Official information:{" "}
      <a href="https://www.mom.gov.sg/passes-and-permits/work-permit-for-foreign-worker/sector-specific-rules/medical-insurance" target="_blank">
        MOM Medical Insurance Requirements
      </a>
    </p>

    <p>
      Need help?{" "}
        <a href="https://healthserve.org.sg/" target="_blank">Healthserve</a>,{" "}
        <a href="https://www.home.org.sg" target="_blank">HOME</a>,{" "}
        <a href="https://www.mom.gov.sg/passes-and-permits/work-permit-for-foreign-worker/sector-specific-rules/medical-insurance" target="_blank">
          Ministry of Manpower (MOM)
        </a>
    </p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.workplaceInjuries")}
    </h3>

    <p>
      {t("resources.workplaceInjuriesDescription")}
    </p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.heatStress")}
    </h3>

    <p>{t("resources.heatStressDescription")}</p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.mentalHealth")}
    </h3>

    
    <p>{t("resources.mentalHealthDescription")}</p>

    <p>
      Support available through{" "}
      <a href="https://www.healthserve.org.sg" target="_blank">HealthServe</a>{" "}
      and{" "}
      <a href="https://www.home.org.sg" target="_blank">HOME</a>.
    </p>
  </div>

  {/* SOCIAL */}
  <div ref={socialRef} style={{ marginTop: "64px", marginBottom: "100px" }}>
    <h2 style={{ fontSize: "36px", marginBottom: "24px" }}>
      {t("resources.social")}
    </h2>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.foodSupport")}
    </h3>

    <p>
      {t("resources.foodSupportDescription")}
    </p>

    <p>
      <a href="https://www.hkm.sg" target="_blank">
        Krishna's Free Meal Programme
      </a>
    </p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.communityActivities")}
    </h3>

    <p>
      {t("resources.communityActivitiesDescription")}
    </p>

    <p>
      <a href="https://www.itsrainingraincoats.com" target="_blank">
        It's Raining Raincoats (IRR)
      </a>
    </p>

    <h3 style={{ fontSize: "24px", marginTop: "20px", marginBottom: "8px", fontWeight: 700 }}>
      {t("resources.learning")}
    </h3>

    <p>
      {t("resources.learningDescription")}
    </p>

    <p>
      Organisations involved include{" "}
      <a href="https://www.healthserve.org.sg" target="_blank">HealthServe</a>,{" "}
      <a href="https://www.mwc.org.sg" target="_blank">MWC</a>,{" "}
      <a href="https://www.home.org.sg" target="_blank">HOME</a>, and{" "}
      <a href="https://www.itsrainingraincoats.com" target="_blank">IRR</a>.
    </p>
  </div>

  </div>
    <div
      style={{
        maxWidth: "1200px",
        margin: "60px auto",
        padding: "0 24px",
      }}
    >
      <h2
        style={{
          fontSize: "32px",
          fontWeight: 700,
          marginBottom: "24px",
          color: "#1A56DB",
        }}
      >
        Latest Community Programmes
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
        }}
      >
        {programmes.map((programme: any, index) => (
          <div
            key={index}
            style={{
              background: "white",
              borderRadius: "16px",
              overflow: "hidden",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          >
            <img
              src={programme.image}
              alt={programme.title}
              style={{
                width: "100%",
                height: "220px",
                objectFit: "cover",
              }}
            />

            <div style={{ padding: "20px" }}>
              <h3>{programme.title}</h3>

              <p
                style={{
                  color: "#555",
                  marginTop: "12px",
                  lineHeight: "1.6",
                }}
              >
                {programme.description}
              </p>

              <a
                href={programme.link}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: "18px",
                  color: "#1A56DB",
                  fontWeight: 600,
                }}
              >
                Learn more →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
  );
}