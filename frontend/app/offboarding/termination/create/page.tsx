// app/offboarding/termination/create/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "@/app/offboarding/termination/page.module.css";

type FormData = {
  employeeId: string;
  initiator: string;
  reason: string;
  employeeComments: string;
  hrComments: string;
  terminationDate: string;
  contractId: string;
};

export default function CreateTerminationRequestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    employeeId: "",
    initiator: "",
    reason: "",
    employeeComments: "",
    hrComments: "",
    terminationDate: "",
    contractId: ""
  });

  const handleChange = (field: keyof FormData, value: string) => {
  // For ID fields, trim immediately
  if (field === 'employeeId' || field === 'contractId') {
    setFormData(prev => ({ ...prev, [field]: value.trim() }));
  } else {
    setFormData(prev => ({ ...prev, [field]: value }));
  }
  setError(null);
};

  const handleSubmit = async () => {
  // Validation
  if (!formData.employeeId.trim()) {  // ← Add .trim() here
    setError("Employee ID is required");
    return;
  }
  if (!formData.initiator) {
    setError("Initiator is required");
    return;
  }
  if (!formData.reason.trim()) {  // ← Add .trim() here
    setError("Reason is required");
    return;
  }
  if (!formData.contractId.trim()) {  // ← Add .trim() here
    setError("Contract ID is required");
    return;
  }

  setLoading(true);
  setError(null);

  try {
    const payload = {
      employeeId: formData.employeeId.trim(),  // ← Add .trim() here
      initiator: formData.initiator,
      reason: formData.reason.trim(),  // ← Add .trim() here
      employeeComments: formData.employeeComments.trim() || undefined,  // ← Add .trim() here
      hrComments: formData.hrComments.trim() || undefined,  // ← Add .trim() here
      terminationDate: formData.terminationDate || undefined,
      contractId: formData.contractId.trim(),  // ← Add .trim() here
      status: "pending"
    };

    console.log("📤 Sending payload:");
    console.table(payload);
    console.log(JSON.stringify(payload, null, 2));

    const response = await axiosInstance.post("/offboarding/requests", payload);
    
    console.log("✅ Success:", response.data);
    router.push("/offboarding/termination");
  } catch (err: any) {
    console.error("❌ Full error:", err);
    console.error("❌ Status:", err.response?.status);
    console.log("❌ Error data:");
    console.table(err.response?.data);
    console.log(JSON.stringify(err.response?.data, null, 2));
    
    // Extract detailed error message
    let errorMsg = "Failed to create termination request";
    
    if (err.response?.data) {
      const data = err.response.data;
      
      // Handle validation errors (array of messages)
      if (Array.isArray(data.message)) {
        errorMsg = "Validation errors:\n" + data.message.map((msg: string, i: number) => `${i + 1}. ${msg}`).join("\n");
      } 
      // Handle single error message
      else if (data.message) {
        errorMsg = data.message;
      }
      // Handle error property
      else if (data.error) {
        errorMsg = `Error: ${data.error}`;
      }
    }
    
    console.error("❌ Final error message:", errorMsg);
    
    // Show in UI with line breaks
    setError(errorMsg);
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

      <h1 className={styles.pageTitle}>Create Termination Request</h1>

      <div className={styles.formContainer}>
        <div className={styles.formGroup}>
          <label className={styles.label}>
            Employee ID <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            value={formData.employeeId}
            onChange={(e) => handleChange("employeeId", e.target.value)}
            placeholder="Enter MongoDB employee ID (e.g., 507f1f77bcf86cd799439011)"
            className={styles.input}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            Initiator <span style={{ color: "red" }}>*</span>
          </label>
          <select 
            value={formData.initiator}
            onChange={(e) => handleChange("initiator", e.target.value)}
            className={styles.select}
          >
            <option value="">Select initiator</option>
            <option value="employee">employee</option>
            <option value="manager">manager</option>
            <option value="hr">hr</option>
          </select>
          <small style={{ color: "#64748b", fontSize: 12 }}>
            Who is initiating this termination?
          </small>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            Termination Date <span style={{ color: "#999" }}>(Optional)</span>
          </label>
          <input
            type="date"
            value={formData.terminationDate}
            onChange={(e) => handleChange("terminationDate", e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            Contract ID <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            value={formData.contractId}
            onChange={(e) => handleChange("contractId", e.target.value)}
            placeholder="Enter MongoDB contract ID"
            className={styles.input}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            Reason <span style={{ color: "red" }}>*</span>
          </label>
          <textarea
            rows={4}
            value={formData.reason}
            onChange={(e) => handleChange("reason", e.target.value)}
            className={styles.textarea}
            placeholder="Provide detailed reason for termination"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            Employee Comments <span style={{ color: "#999" }}>(Optional)</span>
          </label>
          <textarea
            rows={3}
            value={formData.employeeComments}
            onChange={(e) => handleChange("employeeComments", e.target.value)}
            className={styles.textarea}
            placeholder="Comments from the employee"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>
            HR Comments <span style={{ color: "#999" }}>(Optional)</span>
          </label>
          <textarea
            rows={3}
            value={formData.hrComments}
            onChange={(e) => handleChange("hrComments", e.target.value)}
            className={styles.textarea}
            placeholder="Comments from HR"
          />
        </div>

        {error && (
          <div style={{ 
            padding: 12, 
            background: "#fee2e2", 
            border: "1px solid #fecaca", 
            borderRadius: 6,
            color: "#dc2626",
            marginBottom: 20,
            fontSize: 14
          }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button
            onClick={handleSubmit}
            disabled={loading}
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
            {loading ? "Creating..." : "Create Request"}
          </button>
          <button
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