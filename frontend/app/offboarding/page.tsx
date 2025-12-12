// app/offboarding/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

type DashboardStats = {
  totalTerminations: number;
  pendingTerminations: number;
  approvedTerminations: number;
  rejectedTerminations: number;
  totalChecklists: number;
  pendingChecklists: number;
  completedChecklists: number;
};

export default function OffboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalTerminations: 0,
    pendingTerminations: 0,
    approvedTerminations: 0,
    rejectedTerminations: 0,
    totalChecklists: 0,
    pendingChecklists: 0,
    completedChecklists: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load termination requests
      const terminationsResponse = await axiosInstance.get("/offboarding/requests");
      const terminations = terminationsResponse.data || [];

      // Load checklists
      const checklistsResponse = await axiosInstance.get("/offboarding/checklists");
      const checklists = checklistsResponse.data || [];

      // Calculate termination stats
      const pendingTerminations = terminations.filter(
        (t: any) => t.status === "pending" || t.status === "under_review"
      ).length;
      const approvedTerminations = terminations.filter(
        (t: any) => t.status === "approved"
      ).length;
      const rejectedTerminations = terminations.filter(
        (t: any) => t.status === "rejected"
      ).length;

      // Calculate checklist stats
      const completedChecklists = checklists.filter((c: any) => {
        const allItemsApproved = c.items?.every((item: any) => item.status === "approved") ?? false;
        const allEquipmentReturned = c.equipmentList?.every((eq: any) => eq.returned) ?? true;
        const cardReturned = c.cardReturned ?? false;
        return allItemsApproved && allEquipmentReturned && cardReturned;
      }).length;

      setStats({
        totalTerminations: terminations.length,
        pendingTerminations,
        approvedTerminations,
        rejectedTerminations,
        totalChecklists: checklists.length,
        pendingChecklists: checklists.length - completedChecklists,
        completedChecklists,
      });
    } catch (err: any) {
      console.error("Failed to load dashboard data:", err);
      
      if (err.response?.status === 401) {
        setError("Authentication required. Please log in to view the dashboard.");
      } else if (err.response?.status === 403) {
        setError("You don't have permission to access this page.");
      } else {
        setError(err.response?.data?.message || "Failed to load dashboard data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.wrapper}>
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.wrapper}>
        <div style={{ 
          padding: 40, 
          textAlign: "center",
          background: "#fee2e2",
          border: "2px solid #fecaca",
          borderRadius: 12,
          maxWidth: 600,
          margin: "40px auto"
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ color: "#dc2626", marginBottom: 12, fontSize: 20, fontWeight: 600 }}>
            Access Error
          </h2>
          <p style={{ color: "#991b1b", marginBottom: 20, fontSize: 15 }}>
            {error}
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button
              onClick={() => loadDashboardData()}
              style={{
                padding: "12px 24px",
                background: "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Retry
            </button>
            <button
              onClick={() => router.back()}
              style={{
                padding: "12px 24px",
                background: "#6b7280",
                color: "white",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 className={styles.pageTitle}>Employee Offboarding</h1>
        <p style={{ color: "#64748b", fontSize: 16 }}>
          Manage termination requests and clearance checklists
        </p>
      </div>

      {/* Quick Stats Overview */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, color: "#1e293b" }}>
          Overview
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          {/* Total Terminations */}
          <div style={{ 
            padding: 24, 
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: 12,
            color: "white",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8 }}>Total Terminations</div>
            <div style={{ fontSize: 36, fontWeight: 700 }}>{stats.totalTerminations}</div>
          </div>

          {/* Pending Terminations */}
          <div style={{ 
            padding: 24, 
            background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
            borderRadius: 12,
            color: "white",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8 }}>Pending Review</div>
            <div style={{ fontSize: 36, fontWeight: 700 }}>{stats.pendingTerminations}</div>
          </div>

          {/* Total Checklists */}
          <div style={{ 
            padding: 24, 
            background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
            borderRadius: 12,
            color: "white",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8 }}>Total Checklists</div>
            <div style={{ fontSize: 36, fontWeight: 700 }}>{stats.totalChecklists}</div>
          </div>

          {/* Completed Checklists */}
          <div style={{ 
            padding: 24, 
            background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
            borderRadius: 12,
            color: "white",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}>
            <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 8 }}>Completed</div>
            <div style={{ fontSize: 36, fontWeight: 700 }}>{stats.completedChecklists}</div>
          </div>
        </div>
      </div>

      {/* Main Navigation Cards */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, color: "#1e293b" }}>
          Quick Actions
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          
          {/* Termination Requests Card */}
          <div style={{
            padding: 32,
            background: "white",
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            cursor: "pointer",
            transition: "all 0.3s ease"
          }}
          onClick={() => router.push("/offboarding/termination")}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.1)";
            e.currentTarget.style.transform = "translateY(-4px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.05)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
          >
            <div style={{ 
              width: 56, 
              height: 56, 
              borderRadius: 12, 
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
              fontSize: 28
            }}>
              📋
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, color: "#1e293b" }}>
              Termination Requests
            </h3>
            <p style={{ color: "#64748b", fontSize: 15, marginBottom: 20, lineHeight: 1.6 }}>
              View and manage employee termination requests. Approve, reject, or update termination details.
            </p>
            <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#f59e0b" }}>
                  {stats.pendingTerminations}
                </div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Pending</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#10b981" }}>
                  {stats.approvedTerminations}
                </div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Approved</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#ef4444" }}>
                  {stats.rejectedTerminations}
                </div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Rejected</div>
              </div>
            </div>
            <button
              style={{
                width: "100%",
                padding: "12px 24px",
                background: "#667eea",
                color: "white",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#5568d3"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#667eea"}
            >
              View All Requests →
            </button>
          </div>

          {/* Clearance Checklists Card */}
          <div style={{
            padding: 32,
            background: "white",
            borderRadius: 12,
            border: "1px solid #e2e8f0",
            boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            cursor: "pointer",
            transition: "all 0.3s ease"
          }}
          onClick={() => router.push("/offboarding/checklists")}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.1)";
            e.currentTarget.style.transform = "translateY(-4px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.05)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
          >
            <div style={{ 
              width: 56, 
              height: 56, 
              borderRadius: 12, 
              background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
              fontSize: 28
            }}>
              ✅
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, color: "#1e293b" }}>
              Clearance Checklists
            </h3>
            <p style={{ color: "#64748b", fontSize: 15, marginBottom: 20, lineHeight: 1.6 }}>
              Manage offboarding checklists. Track department approvals, equipment returns, and clearance progress.
            </p>
            <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#3b82f6" }}>
                  {stats.totalChecklists}
                </div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Total</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#f59e0b" }}>
                  {stats.pendingChecklists}
                </div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Pending</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#10b981" }}>
                  {stats.completedChecklists}
                </div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>Completed</div>
              </div>
            </div>
            <button
              style={{
                width: "100%",
                padding: "12px 24px",
                background: "#4facfe",
                color: "white",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#3b9ae5"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#4facfe"}
            >
              View All Checklists →
            </button>
          </div>
        </div>
      </div>

      {/* Quick Create Section */}
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20, color: "#1e293b" }}>
          Quick Create
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <button
            onClick={() => router.push("/offboarding/termination/create")}
            style={{
              padding: 20,
              background: "white",
              border: "2px dashed #e2e8f0",
              borderRadius: 8,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 16,
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#667eea";
              e.currentTarget.style.background = "#f8f9ff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.background = "white";
            }}
          >
            <div style={{ 
              width: 48, 
              height: 48, 
              borderRadius: 8, 
              background: "#667eea",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24
            }}>
              ➕
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>
                New Termination Request
              </div>
              <div style={{ fontSize: 14, color: "#64748b" }}>
                Initiate a new employee termination
              </div>
            </div>
          </button>

          <button
            onClick={() => router.push("/offboarding/checklists/create")}
            style={{
              padding: 20,
              background: "white",
              border: "2px dashed #e2e8f0",
              borderRadius: 8,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 16,
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#4facfe";
              e.currentTarget.style.background = "#f0f9ff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.background = "white";
            }}
          >
            <div style={{ 
              width: 48, 
              height: 48, 
              borderRadius: 8, 
              background: "#4facfe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24
            }}>
              ➕
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>
                New Clearance Checklist
              </div>
              <div style={{ fontSize: 14, color: "#64748b" }}>
                Create an offboarding checklist
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}