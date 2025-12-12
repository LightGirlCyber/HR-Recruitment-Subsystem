// app/offboarding/checklists/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

type ChecklistItem = {
  department: string;
  status?: string;
  comments?: string;
  updatedBy?: string;
  updatedAt?: string;
};

type EquipmentItem = {
  equipmentId?: string;
  name: string;
  returned?: boolean;
  condition?: string;
};

type ClearanceChecklist = {
  _id: string;
  terminationId: string | { _id: string; employeeId: string; terminationType: string };
  items?: ChecklistItem[];
  equipmentList?: EquipmentItem[];
  cardReturned?: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function ChecklistsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [checklists, setChecklists] = useState<ClearanceChecklist[]>([]);
  const [filteredChecklists, setFilteredChecklists] = useState<ClearanceChecklist[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    loadChecklists();
  }, []);

  useEffect(() => {
    filterChecklists();
  }, [checklists, searchTerm, statusFilter]);

  const loadChecklists = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/offboarding/checklists");
      setChecklists(response.data || []);
      setError(null);
    } catch (err: any) {
      console.error("Failed to load checklists:", err);
      setError(err.response?.data?.message || "Failed to load checklists");
    } finally {
      setLoading(false);
    }
  };

  const filterChecklists = () => {
    let filtered = [...checklists];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((checklist) => {
        if (!checklist.terminationId) return false;
        
        const terminationId = typeof checklist.terminationId === 'string' 
          ? checklist.terminationId 
          : checklist.terminationId?._id || '';
        const employeeId = typeof checklist.terminationId === 'object' 
          ? checklist.terminationId?.employeeId || ''
          : '';
        
        return (
          terminationId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          employeeId.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((checklist) => {
        const status = getChecklistStatus(checklist);
        return status === statusFilter;
      });
    }

    setFilteredChecklists(filtered);
  };

  const getChecklistStatus = (checklist: ClearanceChecklist): string => {
    const allItemsApproved = checklist.items?.every(item => item.status === "approved") ?? false;
    const allEquipmentReturned = checklist.equipmentList?.every(eq => eq.returned) ?? true;
    const cardReturned = checklist.cardReturned ?? false;

    if (allItemsApproved && allEquipmentReturned && cardReturned) {
      return "completed";
    }

    const hasApprovedItems = checklist.items?.some(item => item.status === "approved") ?? false;
    const hasReturnedEquipment = checklist.equipmentList?.some(eq => eq.returned) ?? false;

    if (hasApprovedItems || hasReturnedEquipment || cardReturned) {
      return "in_progress";
    }

    return "pending";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "#10b981"; // green
      case "in_progress":
        return "#f59e0b"; // orange
      case "pending":
        return "#6b7280"; // gray
      default:
        return "#6b7280";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in_progress":
        return "In Progress";
      case "pending":
        return "Pending";
      default:
        return "Unknown";
    }
  };

  const getProgressPercentage = (checklist: ClearanceChecklist): number => {
    let totalItems = 0;
    let completedItems = 0;

    // Count department approvals
    if (checklist.items && checklist.items.length > 0) {
      totalItems += checklist.items.length;
      completedItems += checklist.items.filter(item => item.status === "approved").length;
    }

    // Count equipment returns
    if (checklist.equipmentList && checklist.equipmentList.length > 0) {
      totalItems += checklist.equipmentList.length;
      completedItems += checklist.equipmentList.filter(eq => eq.returned).length;
    }

    // Count card return
    totalItems += 1;
    if (checklist.cardReturned) completedItems += 1;

    return totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this checklist?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/offboarding/checklists/${id}`);
      setChecklists(checklists.filter(c => c._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete checklist");
    }
  };

  if (loading) {
    return (
      <div className={styles.wrapper}>
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>Loading checklists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h1 className={styles.pageTitle}>Clearance Checklists</h1>
          <button
            onClick={() => router.push("/offboarding/checklists/create")}
            className={styles.submitButton}
            style={{
              background: "#3b82f6",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600
            }}
          >
            + Create New Checklist
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, marginBottom: 16 }}>
          <input
            type="text"
            placeholder="Search by termination ID or employee ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.input}
            style={{ padding: "10px 16px" }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.select}
            style={{ minWidth: 180 }}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
          <div style={{ 
            padding: 20, 
            background: "#f8fafc", 
            borderRadius: 8, 
            border: "1px solid #e2e8f0" 
          }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>
              {checklists.length}
            </div>
            <div style={{ fontSize: 14, color: "#64748b" }}>Total Checklists</div>
          </div>
          <div style={{ 
            padding: 20, 
            background: "#fef3c7", 
            borderRadius: 8, 
            border: "1px solid #fde68a" 
          }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#92400e", marginBottom: 4 }}>
              {checklists.filter(c => getChecklistStatus(c) === "in_progress").length}
            </div>
            <div style={{ fontSize: 14, color: "#78350f" }}>In Progress</div>
          </div>
          <div style={{ 
            padding: 20, 
            background: "#d1fae5", 
            borderRadius: 8, 
            border: "1px solid #a7f3d0" 
          }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>
              {checklists.filter(c => getChecklistStatus(c) === "completed").length}
            </div>
            <div style={{ fontSize: 14, color: "#047857" }}>Completed</div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{ 
          padding: 12, 
          background: "#fee2e2", 
          border: "1px solid #fecaca", 
          borderRadius: 6,
          color: "#dc2626",
          marginBottom: 20
        }}>
          {error}
        </div>
      )}

      {/* Checklists List */}
      {filteredChecklists.length === 0 ? (
        <div style={{ 
          padding: 60, 
          textAlign: "center", 
          background: "#f8fafc", 
          borderRadius: 8,
          border: "2px dashed #e2e8f0"
        }}>
          <h3 style={{ color: "#64748b", marginBottom: 12 }}>
            {searchTerm || statusFilter !== "all" ? "No checklists found" : "No checklists yet"}
          </h3>
          <p style={{ color: "#94a3b8", marginBottom: 20 }}>
            {searchTerm || statusFilter !== "all" 
              ? "Try adjusting your filters" 
              : "Create your first clearance checklist to get started"
            }
          </p>
          {!searchTerm && statusFilter === "all" && (
            <button
              onClick={() => router.push("/offboarding/checklists/create")}
              className={styles.submitButton}
              style={{
                background: "#3b82f6",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: 6,
                cursor: "pointer"
              }}
            >
              Create First Checklist
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {filteredChecklists.map((checklist) => {
            const status = getChecklistStatus(checklist);
            const progress = getProgressPercentage(checklist);
            const employeeId = typeof checklist.terminationId === 'object' 
              ? checklist.terminationId?.employeeId || 'N/A'
              : 'N/A';
            const terminationType = typeof checklist.terminationId === 'object' 
              ? checklist.terminationId?.terminationType || 'N/A'
              : 'N/A';

            return (
              <div 
                key={checklist._id}
                style={{ 
                  padding: 20, 
                  background: "white", 
                  borderRadius: 8, 
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
                        Employee: {employeeId}
                      </h3>
                      <span style={{
                        padding: "4px 12px",
                        borderRadius: 16,
                        fontSize: 12,
                        fontWeight: 600,
                        background: getStatusColor(status) + "20",
                        color: getStatusColor(status)
                      }}>
                        {getStatusLabel(status)}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, color: "#64748b", marginBottom: 4 }}>
                      Termination Type: {terminationType}
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>
                      Created: {new Date(checklist.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      onClick={() => router.push(`/offboarding/checklists/${checklist._id}`)}
                      style={{
                        padding: "8px 16px",
                        background: "#3b82f6",
                        color: "white",
                        border: "none",
                        borderRadius: 6,
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: 600
                      }}
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleDelete(checklist._id)}
                      style={{
                        padding: "8px 16px",
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        borderRadius: 6,
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: 600
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>Progress</span>
                    <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>{progress}%</span>
                  </div>
                  <div style={{ 
                    width: "100%", 
                    height: 8, 
                    background: "#e2e8f0", 
                    borderRadius: 4,
                    overflow: "hidden"
                  }}>
                    <div style={{ 
                      width: `${progress}%`, 
                      height: "100%", 
                      background: getStatusColor(status),
                      transition: "width 0.3s ease"
                    }} />
                  </div>
                </div>

                {/* Summary Info */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                  <div style={{ padding: 12, background: "#f8fafc", borderRadius: 6 }}>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>Departments</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: "#1e293b" }}>
                      {checklist.items?.filter(i => i.status === "approved").length || 0}/{checklist.items?.length || 0}
                    </div>
                  </div>
                  <div style={{ padding: 12, background: "#f8fafc", borderRadius: 6 }}>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>Equipment</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: "#1e293b" }}>
                      {checklist.equipmentList?.filter(e => e.returned).length || 0}/{checklist.equipmentList?.length || 0}
                    </div>
                  </div>
                  <div style={{ padding: 12, background: "#f8fafc", borderRadius: 6 }}>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>Card Status</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: checklist.cardReturned ? "#10b981" : "#ef4444" }}>
                      {checklist.cardReturned ? "Returned" : "Pending"}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}