// app/offboarding/termination/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

type TerminationRequest = {
  _id: string;
  employeeId: string;
  terminationType: string;
  status: string;
  reason: string;
  noticeDate: string;
  lastWorkingDay: string;
  requestedBy: string;
  managerComments?: string;
  createdAt: string;
  updatedAt: string;
};

export default function TerminationRequestDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [request, setRequest] = useState<TerminationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadRequestDetails();
    }
  }, [id]);

  const loadRequestDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get<TerminationRequest>(`/offboarding/requests/${id}`);
      setRequest(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load request details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (newStatus: string) => {
    setActionLoading(true);
    try {
      await axiosInstance.patch(`/offboarding/requests/${id}`, { status: newStatus });
      await loadRequestDetails();
      alert(`Request status updated to: ${newStatus}`);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending": return styles.statusPending;
      case "approved": return styles.statusApproved;
      case "rejected": return styles.statusRejected;
      case "in_review": 
      case "under review": return styles.statusReview;
      case "completed": return styles.statusApproved;
      default: return "";
    }
  };

  if (loading) {
    return (
      <div className={styles.wrapper}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className={styles.wrapper}>
        <p style={{ color: "red" }}>{error || "Request not found"}</p>
        <button onClick={() => router.push("/offboarding/termination")} className={styles.updateButton}>
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div style={{ marginBottom: 20 }}>
        <button
          onClick={() => router.push("/offboarding/termination")}
          style={{ background: "transparent", border: "1px solid #ccc", padding: "8px 16px", cursor: "pointer", borderRadius: "4px" }}
        >
          ← Back to Dashboard
        </button>
      </div>

      <h1 className={styles.pageTitle}>Termination Request Details</h1>

      {/* Header Card */}
      <div className={styles.card} style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div>
            <h2 style={{ margin: 0, marginBottom: 8 }}>Employee ID: {request.employeeId}</h2>
            <div style={{ display: "flex", gap: 8 }}>
              <span className={`${styles.statusBadge} ${request.terminationType === "Resignation" ? styles.statusPending : styles.statusRejected}`}>
                {request.terminationType}
              </span>
              <span className={`${styles.statusBadge} ${getStatusClass(request.status)}`}>
                {request.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Information */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16, marginBottom: 20 }}>
        <div className={styles.card}>
          <p style={{ color: "#666", margin: 0, marginBottom: 4 }}>Request ID</p>
          <p style={{ fontWeight: "600", margin: 0 }}>{request._id.slice(-8)}</p>
        </div>
        <div className={styles.card}>
          <p style={{ color: "#666", margin: 0, marginBottom: 4 }}>Notice Date</p>
          <p style={{ fontWeight: "600", margin: 0 }}>{new Date(request.noticeDate).toLocaleDateString()}</p>
        </div>
        <div className={styles.card}>
          <p style={{ color: "#666", margin: 0, marginBottom: 4 }}>Last Working Day</p>
          <p style={{ fontWeight: "600", margin: 0 }}>{new Date(request.lastWorkingDay).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Details */}
      <div className={styles.card} style={{ marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Termination Details</h3>
        <div style={{ display: "grid", gap: 16 }}>
          <div>
            <p style={{ fontWeight: "600", margin: 0, marginBottom: 4 }}>Requested By</p>
            <p style={{ margin: 0 }}>{request.requestedBy}</p>
          </div>
          <div>
            <p style={{ fontWeight: "600", margin: 0, marginBottom: 4 }}>Reason</p>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{request.reason}</p>
          </div>
          {request.managerComments && (
            <div>
              <p style={{ fontWeight: "600", margin: 0, marginBottom: 4 }}>Manager Comments</p>
              <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{request.managerComments}</p>
            </div>
          )}
        </div>
      </div>

      {/* Status Actions */}
      <div className={styles.card}>
        <h3 style={{ marginTop: 0 }}>Actions</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {request.status === "pending" && (
            <>
              <button
                onClick={() => updateRequestStatus("in_review")}
                disabled={actionLoading}
                className={styles.updateButton}
                style={{ background: "#007bff" }}
              >
                Start Review
              </button>
              <button
                onClick={() => updateRequestStatus("rejected")}
                disabled={actionLoading}
                className={styles.updateButton}
                style={{ background: "#dc3545" }}
              >
                Reject Request
              </button>
            </>
          )}
          {(request.status === "in_review" || request.status === "under review") && (
            <>
              <button
                onClick={() => updateRequestStatus("approved")}
                disabled={actionLoading}
                className={styles.updateButton}
                style={{ background: "#28a745" }}
              >
                Approve Termination
              </button>
              <button
                onClick={() => updateRequestStatus("rejected")}
                disabled={actionLoading}
                className={styles.updateButton}
                style={{ background: "#dc3545" }}
              >
                Reject Request
              </button>
            </>
          )}
          {request.status === "approved" && (
            <button
              onClick={() => updateRequestStatus("completed")}
              disabled={actionLoading}
              className={styles.updateButton}
              style={{ background: "#28a745" }}
            >
              Complete Offboarding
            </button>
          )}
        </div>
      </div>
    </div>
  );
}