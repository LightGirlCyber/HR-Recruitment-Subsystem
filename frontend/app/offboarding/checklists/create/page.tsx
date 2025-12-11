// app/offboarding/checklists/create/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

type TerminationRequest = {
  _id: string;
  employeeId: string;
  terminationType: string;
  status: string;
};

type Task = {
  taskName: string;
  assignedTo: string;
  status: string;
  dueDate?: string;
  notes?: string;
};

const DEFAULT_TASKS: Task[] = [
  { taskName: "IT Asset Return", assignedTo: "IT Department", status: "pending" },
  { taskName: "HR Exit Interview", assignedTo: "HR Manager", status: "pending" },
  { taskName: "Finance Clearance", assignedTo: "Finance Team", status: "pending" },
  { taskName: "Access Revocation", assignedTo: "System Admin", status: "pending" },
  { taskName: "Final Payroll Processing", assignedTo: "Payroll Team", status: "pending" }
];

export default function CreateChecklistPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminationRequests, setTerminationRequests] = useState<TerminationRequest[]>([]);
  
  const [formData, setFormData] = useState({
    terminationRequestId: "",
    overallStatus: "pending"
  });

  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS);

  useEffect(() => {
    loadTerminationRequests();
  }, []);

  const loadTerminationRequests = async () => {
    try {
      const response = await axiosInstance.get("/offboarding/requests");
      // Filter for approved requests that might not have checklists yet
      const approved = (response.data || []).filter(
        (req: TerminationRequest) => req.status === "approved" || req.status === "in_review"
      );
      setTerminationRequests(approved);
    } catch (err) {
      console.error("Failed to load termination requests:", err);
    }
  };

  const handleAddTask = () => {
    setTasks([...tasks, { taskName: "", assignedTo: "", status: "pending", notes: "" }]);
  };

  const handleRemoveTask = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const handleTaskChange = (index: number, field: keyof Task, value: string) => {
    const updatedTasks = [...tasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setTasks(updatedTasks);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.terminationRequestId) {
      setError("Please select a termination request");
      return;
    }

    if (tasks.length === 0) {
      setError("Please add at least one task");
      return;
    }

    // Validate tasks
    for (const task of tasks) {
      if (!task.taskName || !task.assignedTo) {
        setError("All tasks must have a name and assignee");
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      await axiosInstance.post("/offboarding/checklists", {
        terminationRequestId: formData.terminationRequestId,
        tasks: tasks,
        overallStatus: formData.overallStatus
      });

      router.push("/offboarding/checklists");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create checklist");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div style={{ marginBottom: 20 }}>
        <button
          onClick={() => router.back()}
          style={{ 
            background: "transparent", 
            border: "1px solid #e2e8f0", 
            padding: "8px 16px", 
            cursor: "pointer", 
            borderRadius: "6px" 
          }}
        >
          ← Back
        </button>
      </div>

      <h1 className={styles.pageTitle}>Create Clearance Checklist</h1>

      <div className={styles.formContainer}>
        <div style={{ marginBottom: 24 }}>
          {/* Termination Request Selection */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              Termination Request <span style={{ color: "red" }}>*</span>
            </label>
            <select
              value={formData.terminationRequestId}
              onChange={(e) => setFormData({ ...formData, terminationRequestId: e.target.value })}
              className={styles.select}
              required
            >
              <option value="">Select termination request</option>
              {terminationRequests.map((req) => (
                <option key={req._id} value={req._id}>
                  {req.employeeId} - {req.terminationType} ({req.status})
                </option>
              ))}
            </select>
            {terminationRequests.length === 0 && (
              <small style={{ color: "#64748b", display: "block", marginTop: 4 }}>
                No approved termination requests available. Create one first.
              </small>
            )}
          </div>

          {/* Overall Status */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              Overall Status <span style={{ color: "red" }}>*</span>
            </label>
            <select
              value={formData.overallStatus}
              onChange={(e) => setFormData({ ...formData, overallStatus: e.target.value })}
              className={styles.select}
              required
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Tasks Section */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Clearance Tasks</h3>
            <button
              type="button"
              onClick={handleAddTask}
              className={styles.updateButton}
              style={{ background: "#16a34a" }}
            >
              + Add Task
            </button>
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            {tasks.map((task, index) => (
              <div 
                key={index} 
                style={{ 
                  padding: 16, 
                  background: "#f8fafc", 
                  borderRadius: 8, 
                  border: "1px solid #e2e8f0" 
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h4 style={{ margin: 0, fontSize: 16 }}>Task {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => handleRemoveTask(index)}
                    style={{
                      background: "#ef4444",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: 4,
                      cursor: "pointer",
                      fontSize: 13
                    }}
                  >
                    Remove
                  </button>
                </div>

                <div style={{ display: "grid", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                      Task Name <span style={{ color: "red" }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={task.taskName}
                      onChange={(e) => handleTaskChange(index, "taskName", e.target.value)}
                      placeholder="e.g., IT Asset Return"
                      className={styles.input}
                      required
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                        Assigned To <span style={{ color: "red" }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={task.assignedTo}
                        onChange={(e) => handleTaskChange(index, "assignedTo", e.target.value)}
                        placeholder="e.g., IT Department"
                        className={styles.input}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                        Due Date <span style={{ color: "#999" }}>(Optional)</span>
                      </label>
                      <input
                        type="date"
                        value={task.dueDate || ""}
                        onChange={(e) => handleTaskChange(index, "dueDate", e.target.value)}
                        className={styles.input}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                      Notes <span style={{ color: "#999" }}>(Optional)</span>
                    </label>
                    <textarea
                      value={task.notes || ""}
                      onChange={(e) => handleTaskChange(index, "notes", e.target.value)}
                      placeholder="Additional instructions or notes"
                      className={styles.textarea}
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            ))}

            {tasks.length === 0 && (
              <div style={{ 
                padding: 32, 
                textAlign: "center", 
                background: "#f8fafc", 
                borderRadius: 8,
                border: "2px dashed #e2e8f0"
              }}>
                <p style={{ color: "#64748b", marginBottom: 12 }}>No tasks added yet</p>
                <button
                  type="button"
                  onClick={handleAddTask}
                  className={styles.updateButton}
                >
                  Add Your First Task
                </button>
              </div>
            )}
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

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={styles.submitButton}
            style={{
              flex: 1,
              padding: 12,
              background: loading ? "#94a3b8" : "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: 6,
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 16,
              fontWeight: 600
            }}
          >
            {loading ? "Creating..." : "Create Checklist"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={loading}
            style={{
              flex: 1,
              padding: 12,
              background: "#f0f0f0",
              color: "#333",
              border: "1px solid #e2e8f0",
              borderRadius: 6,
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: 16,
              fontWeight: 600
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}