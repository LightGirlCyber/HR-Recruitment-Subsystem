// app/offboarding/checklists/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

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

export default function UpdateChecklistPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();

  const [checklist, setChecklist] = useState<ClearanceChecklist | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadChecklist();
  }, [id]);

  const loadChecklist = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/offboarding/checklists/${id}`);
      setChecklist(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load checklist");
      console.error(err);
    } finally {
      setLoading(false);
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

      await axiosInstance.patch(`/offboarding/checklists/${id}`, {
        tasks: updatedTasks
      });

      await loadChecklist();
      alert("Task updated successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update task");
    } finally {
      setActionLoading(false);
    }
  };

  const updateOverallStatus = async (newStatus: string) => {
    setActionLoading(true);
    try {
      await axiosInstance.patch(`/offboarding/checklists/${id}`, {
        overallStatus: newStatus
      });

      await loadChecklist();
      alert("Checklist status updated!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status");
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
      case "approved": 
      case "completed": return styles.statusApproved;
      case "rejected": return styles.statusRejected;
      case "in_progress":
      case "in_review": return styles.statusReview;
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

  if (error || !checklist) {
    return (
      <div className={styles.wrapper}>
        <p style={{ color: "red" }}>{error || "Checklist not found"}</p>
        <button 
          onClick={() => router.push("/offboarding/checklists")} 
          className={styles.updateButton}
        >
          ← Back to Checklists
        </button>
      </div>
    );
  }

  const progress = calculateProgress();

  return (
    <div className={styles.wrapper}>
      <div style={{ marginBottom: 20 }}>
        <button
          onClick={() => router.push("/offboarding/checklists")}
          style={{ 
            background: "transparent", 
            border: "1px solid #e2e8f0", 
            padding: "8px 16px", 
            cursor: "pointer", 
            borderRadius: "6px" 
          }}
        >
          ← Back to Checklists
        </button>
      </div>

      <h1 className={styles.pageTitle}>Clearance Checklist Details</h1>

      {/* Header Card */}
      <div className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div>
            <h2 style={{ margin: 0, marginBottom: 8 }}>Checklist ID: {checklist._id.slice(-8)}</h2>
            <p style={{ color: "#64748b", margin: 0 }}>
              Termination Request: {checklist.terminationRequestId.slice(-8)}
            </p>
          </div>
          <span className={`${styles.statusBadge} ${getStatusClass(checklist.overallStatus)}`}>
            {checklist.overallStatus}
          </span>
        </div>
      </div>

      {/* Progress Card */}
      <div className={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Overall Progress</h3>
          <span style={{ fontSize: "24px", fontWeight: "bold", color: "#3b82f6" }}>
            {progress}%
          </span>
        </div>
        <div style={{ width: "100%", height: 12, background: "#e2e8f0", borderRadius: 6, overflow: "hidden" }}>
          <div 
            style={{ 
              height: "100%", 
              background: progress === 100 ? "#16a34a" : "#3b82f6",
              width: `${progress}%`,
              transition: "width 0.3s ease"
            }}
          />
        </div>
      </div>

      {/* Tasks List */}
      <div className={styles.card}>
        <h3 style={{ marginTop: 0 }}>Clearance Tasks</h3>
        
        {checklist.tasks && checklist.tasks.length > 0 ? (
          <div style={{ display: "grid", gap: 16 }}>
            {checklist.tasks.map((task, index) => (
              <div 
                key={index} 
                style={{ 
                  padding: 16, 
                  background: "#f8fafc", 
                  borderRadius: 8, 
                  border: "1px solid #e2e8f0" 
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: 0, marginBottom: 4, fontSize: 16 }}>{task.taskName}</h4>
                    <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>
                      Assignee: {task.assignedTo}
                    </p>
                    {task.dueDate && (
                      <p style={{ margin: 0, color: "#64748b", fontSize: 14, marginTop: 4 }}>
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                    {task.completedDate && (
                      <p style={{ margin: 0, color: "#16a34a", fontSize: 14, marginTop: 4 }}>
                        Completed: {new Date(task.completedDate).toLocaleDateString()}
                      </p>
                    )}
                    {task.notes && (
                      <p style={{ margin: 0, color: "#64748b", fontSize: 14, marginTop: 4, fontStyle: "italic" }}>
                        Note: {task.notes}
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
                        style={{ background: "#3b82f6" }}
                      >
                        Start Task
                      </button>
                    )}
                    <button
                      onClick={() => updateTaskStatus(index, "completed")}
                      disabled={actionLoading}
                      className={styles.updateButton}
                      style={{ background: "#16a34a" }}
                    >
                      Mark Complete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: "#64748b" }}>No tasks defined for this checklist</p>
        )}
      </div>

      {/* Overall Status Update */}
      <div className={styles.card}>
        <h3 style={{ marginTop: 0 }}>Update Overall Status</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            onClick={() => updateOverallStatus("pending")}
            disabled={actionLoading}
            className={styles.updateButton}
            style={{ background: "#ca8a04" }}
          >
            Mark as Pending
          </button>
          <button
            onClick={() => updateOverallStatus("in_progress")}
            disabled={actionLoading}
            className={styles.updateButton}
            style={{ background: "#3b82f6" }}
          >
            Mark as In Progress
          </button>
          {progress === 100 && (
            <button
              onClick={() => updateOverallStatus("completed")}
              disabled={actionLoading}
              className={styles.updateButton}
              style={{ background: "#16a34a" }}
            >
              Mark as Completed
            </button>
          )}
        </div>
      </div>

      {/* View Termination Request */}
      <div style={{ marginTop: 20 }}>
        <button
          onClick={() => router.push(`/offboarding/termination/${checklist.terminationRequestId}`)}
          className={styles.updateButton}
          style={{ background: "#6366f1" }}
        >
          View Related Termination Request →
        </button>
      </div>
    </div>
  );
}