"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../../termination/page.module.css";

export default function UpdateChecklistPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const router = useRouter();

  const [checklist, setChecklist] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get(`/offboarding/checklists/${id}`)
      .then((res) => {
        setChecklist(res.data);
        setStatus(res.data.status);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    await axiosInstance.patch(`/offboarding/checklists/${id}`, { status });
    router.push("/offboarding/checklists");
  };

  if (loading) return <div className={styles.wrapper}>Loading...</div>;

  if (!checklist)
    return <div className={styles.wrapper}>Checklist not found</div>;

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.pageTitle}>Update Checklist</h1>

      <div className={styles.tableContainer} style={{ padding: 20 }}>
        <p><strong>ID:</strong> {checklist._id}</p>
        <p><strong>Termination ID:</strong> {checklist.terminationId}</p>

        <label style={{ display: "block", marginTop: 20 }}>
          <strong>Status</strong>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: 10,
              borderRadius: 6,
              border: "1px solid #ccc",
              marginTop: 6,
              width: "100%"
            }}
          >
            <option value="pending">Pending</option>
            <option value="partial">Partial</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
          <button onClick={handleSave} className={styles.updateButton}>
            Save
          </button>

          <button
            onClick={() => router.push("/offboarding/checklists")}
            className={styles.updateButton}
            style={{ backgroundColor: "#64748b" }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}