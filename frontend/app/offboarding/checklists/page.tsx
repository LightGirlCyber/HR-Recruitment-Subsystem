// app/offboarding/checklists/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

type ClearanceTask = {
  taskName: string;
  assignedTo: string;
  status: string;
  dueDate?: string;
  completedDate?: string;
};

type Checklist = {
  _id: string;
  terminationRequestId: string;
  tasks: ClearanceTask[];
  overallStatus: string;
  createdAt: string;
  updatedAt: string;
};

export default function ChecklistListPage() {
  const router = useRouter();
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadChecklists();
  }, []);

  const loadChecklists = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/offboarding/checklists");
      setChecklists(response.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load checklists");
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (checklist: Checklist) => {
    if (!checklist.tasks || checklist.tasks.length === 0) return 0;
    const completed = checklist.tasks.filter(t => t.status === "completed").length;
    return Math.round((completed / checklist.tasks.length) * 100);
  };

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending": return styles.statusPending;
      case "in_progress": return styles.statusReview;
      case "completed": return styles.statusApproved;
      case "rejected": return styles.statusRejected;
      default: return "";
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this checklist?")) return;
    
    try {
      await axiosInstance.delete(`/offboarding/checklists/${id}`);
      setChecklists((prev) => prev.filter((cl) => cl._id !== id));
      alert("Checklist deleted successfully!");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete checklist");
    }
  };

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.pageTitle}>Offboarding Checklists</h1>

      {/* Action Buttons */}
      <div style={{ marginBottom: 20, display: "flex", gap: 12 }}>
        <Link href="/offboarding/checklists/create" className={styles.updateButton}>
          + Create Checklist
        </Link>
        <Link 
          href="/offboarding/termination" 
          className={styles.updateButton}
          style={{ background: "#6366f1" }}
        >
          View Termination Requests
        </Link>
      </div>

      {loading ? (
        <div className={styles.tableContainer}>
          <p style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
            Loading checklists...
          </p>
        </div>
      ) : error ? (
        <div className={styles.tableContainer}>
          <p style={{ color: "#dc2626", padding: "20px" }}>{error}</p>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Checklist ID</th>
                <th className={styles.th}>Termination Request</th>
                <th className={styles.th}>Tasks</th>
                <th className={styles.th}>Progress</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Created</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {checklists.map((checklist) => {
                const progress = calculateProgress(checklist);
                const totalTasks = checklist.tasks?.length || 0;
                const completedTasks = checklist.tasks?.filter(t => t.status === "completed").length || 0;

                return (
                  <tr key={checklist._id} className={styles.row}>
                    <td className={styles.td}>
                      <span style={{ fontFamily: "monospace", fontSize: "13px" }}>
                        {checklist._id.slice(-8)}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <Link
                        href={`/offboarding/termination/${checklist.terminationRequestId}`}
                        style={{ color: "#3b82f6", textDecoration: "underline" }}
                      >
                        {checklist.terminationRequestId.slice(-8)}
                      </Link>
                    </td>
                    <td className={styles.td}>
                      <span style={{ fontSize: "14px", color: "#64748b" }}>
                        {completedTasks} / {totalTasks}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ 
                          width: 80, 
                          height: 8, 
                          background: "#e2e8f0", 
                          borderRadius: 4,
                          overflow: "hidden"
                        }}>
                          <div style={{
                            width: `${progress}%`,
                            height: "100%",
                            background: progress === 100 ? "#16a34a" : "#3b82f6",
                            transition: "width 0.3s ease"
                          }} />
                        </div>
                        <span style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b" }}>
                          {progress}%
                        </span>
                      </div>
                    </td>
                    <td className={styles.td}>
                      <span className={`${styles.statusBadge} ${getStatusClass(checklist.overallStatus)}`}>
                        {checklist.overallStatus}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span style={{ fontSize: "13px", color: "#64748b" }}>
                        {new Date(checklist.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => router.push(`/offboarding/checklists/${checklist._id}`)}
                          className={styles.updateButton}
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDelete(checklist._id)}
                          className={styles.deleteButton}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {checklists.length === 0 && (
                <tr>
                  <td colSpan={7} className={styles.td} style={{ textAlign: "center", padding: "40px" }}>
                    <p style={{ color: "#64748b", marginBottom: 12 }}>No checklists found.</p>
                    <Link href="/offboarding/checklists/create" className={styles.updateButton}>
                      Create Your First Checklist
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}