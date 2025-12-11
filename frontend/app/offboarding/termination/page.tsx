// app/offboarding/termination/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "./page.module.css";

type TerminationRequest = {
  _id: string;
  employeeId?: string;
  reason?: string;
  status?: string;
};

export default function TerminationRequestsPage() {
  const [requests, setRequests] = useState<TerminationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get<TerminationRequest[]>("/offboarding/requests")
      .then((res) => setRequests(res.data ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.pageTitle}>Termination Requests</h1>

      <div style={{ marginBottom: 20 }}>
        <Link href="/offboarding/termination/create" className={styles.updateButton}>
          + Create Termination Request
        </Link>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>ID</th>
                <th className={styles.th}>Employee</th>
                <th className={styles.th}>Reason</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req._id} className={styles.row}>
                  <td className={styles.td}>{req._id}</td>
                  <td className={styles.td}>{req.employeeId || "-"}</td>
                  <td className={styles.td}>{req.reason || "-"}</td>
                  <td className={styles.td}>
                    <span className={styles.statusBadge}>
                      {req.status}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <Link
                      href={`/offboarding/termination/${req._id}`}
                      className={styles.updateButton}
                    >
                      Update
                    </Link>
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td className={styles.td} colSpan={5}>
                    No requests found.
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