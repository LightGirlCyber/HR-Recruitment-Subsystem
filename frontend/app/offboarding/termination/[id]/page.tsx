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

type ClearanceTask = {
  taskName: string;
  assignedTo: string;
  status: string;
  dueDate?: string;
  completedDate?: string;
  notes?: string;
};

type ClearanceChecklist = {
  _id: string;
  terminationRequestId: string;
  tasks: ClearanceTask[];
  overallStatus: string;
  createdAt: string;
  updatedAt: string;
};

export default function TerminationRequestDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [request, setRequest] = useState<TerminationRequest | null>(null);
  const [checklist, setChecklist] = useState<ClearanceChecklist | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadRequestDetails();
      loadClearanceChecklist();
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

  const loadClearanceChecklist = async () => {
    try {
      const response = await axiosInstance.get<ClearanceChecklist[]>(`/offboarding/checklists?terminationId=${id}`);
      const checklists = response.data || [];
      if (checklists.length > 0) {
        setChecklist(checklists[0]);
      }
    } catch (err) {
      console.error("Failed to load checklist:", err);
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

  const createClearanceChecklist = async () => {
    setActionLoading(true);
    try {
      await axiosInstance.post("/offboarding/checklists", {
        terminationRequestId: id,
        tasks: [
          { taskName: "IT Asset Return", assignedTo: "IT Department", status: "pending" },
          { taskName: "HR Exit Interview", assignedTo: "HR Manager", status: "pending" },
          { taskName: "Finance Clearance", assignedTo: "Finance Team", status: "pending" },
          { taskName: "Access Revocation", assignedTo: "System Admin", status: "pending" },
          { taskName: "Final Payroll Processing", assignedTo: "Payroll Team", status: "pending" }
        ],
        overallStatus: "in_progress"
      });
      await loadClearanceChecklist();
      alert("Clearance checklist created successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create checklist");
    } finally {
      setActionLoading(false);
    }
  };

  const updateTaskStatus = async (taskIndex: number, newStatus: string) => {
    if (!checklist) return;

    setActionLoading(true);
    try {
      const updatedTasks = [...checklist.tasks];
      updatedTasks[taskIndex] = {
        ...updatedTasks[taskIndex],
        status: newStatus,
        completedDate: newStatus === "completed" ? new Date().toISOString() : undefined
      };

      await axiosInstance.patch(`/offboarding/checklists/${checklist._id}`, {
        tasks: updatedTasks
      });

      await loadClearanceChecklist();
      alert("Task updated successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update task");
    } finally {
      setActionLoading(false);
    }
  };

  const calculateProgress = () => {
    if (!checklist || !checklist.tasks || checklist.tasks.length === 0) return 0;
    const completed = checklist.tasks.filter(t => t.status === "completed").length;
    return Math.round((completed / checklist.tasks.length) * 100);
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

  const progress = calculateProgress();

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

      {/* Clearance Progress */}
      {checklist && (
        <>
          <div className={styles.card} style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Clearance Progress</h3>
              <span style={{ fontSize: "24px", fontWeight: "bold", color: "#007bff" }}>{progress}%</span>
            </div>
            <div style={{ width: "100%", height: 12, background: "#e0e0e0", borderRadius: 6, overflow: "hidden" }}>
              <div 
                style={{ 
                  height: "100%", 
                  background: progress === 100 ? "#28a745" : "#007bff",
                  width: `${progress}%`,
                  transition: "width 0.3s ease"
                }}
              />
            </div>
          </div>

          {/* Clearance Tasks */}
          <div className={styles.card} style={{ marginBottom: 20 }}>
            <h3 style={{ marginTop: 0 }}>Clearance Checklist</h3>
            <div style={{ display: "grid", gap: 16 }}>
              {checklist.tasks.map((task, index) => (
                <div key={index} style={{ padding: 16, background: "#f9f9f9", borderRadius: 8, border: "1px solid #e0e0e0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: 0, marginBottom: 4 }}>{task.taskName}</h4>
                      <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>Assignee: {task.assignedTo}</p>
                      {task.completedDate && (
                        <p style={{ margin: 0, color: "#28a745", fontSize: "14px", marginTop: 4 }}>
                          Completed: {new Date(task.completedDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <span className={`${styles.statusBadge} ${getStatusClass(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                  {task.status !== "completed" && (
                    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                      {task.status === "pending" && (
                        <button
                          onClick={() => updateTaskStatus(index, "in_progress")}
                          disabled={actionLoading}
                          className={styles.updateButton}
                          style={{ background: "#007bff" }}
                        >
                          Start Task
                        </button>
                      )}
                      <button
                        onClick={() => updateTaskStatus(index, "completed")}
                        disabled={actionLoading}
                        className={styles.updateButton}
                        style={{ background: "#28a745" }}
                      >
                        Mark Complete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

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
          {request.status === "approved" && !checklist && (
            <button
              onClick={createClearanceChecklist}
              disabled={actionLoading}
              className={styles.updateButton}
              style={{ background: "#6f42c1" }}
            >
              Generate Clearance Checklist
            </button>
          )}
          {checklist && progress === 100 && request.status !== "completed" && (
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