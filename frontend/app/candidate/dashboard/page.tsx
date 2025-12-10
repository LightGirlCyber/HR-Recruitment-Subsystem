"use client";

import Link from "next/link";
import styles from "./page.module.css";
import { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import { jwtDecode } from "jwt-decode";

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [candidateInfo, setCandidateInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
    async function loadDashboard() {
      try {
        const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTM5YzhiYzkyMTk1OGE1NTYwNWJhZDQiLCJyb2xlcyI6WyJKb2IgQ2FuZGlkYXRlIl0sImNhbmRpZGF0ZU51bWJlciI6IkNBTi0yMDI1MTIxMC0wMDEiLCJlbWFpbCI6ImNhbmRpZGF0ZTk5OUBleGFtcGxlLmNvbSIsInN0YXR1cyI6IkFQUExJRUQiLCJpYXQiOjE3MzM4NjgwNzIsImV4cCI6MTczMzk1NDQ3Mn0.6VYwGHGaK0gWDqKCrZEQeNjhvGXnv9Xj8jqZV7xN1234"; // COPY YOUR ACTUAL TOKEN HERE

        // Decode the token to get user ID
        const decoded: any = jwtDecode(token);
        console.log("🔍 Decoded token:", decoded);
        const userId = decoded.userid;
        console.log("🔍 User ID from token:", userId);

        if (!userId) {
          console.error("❌ No user ID in token!");
          return;
        }

        // Get current user info for display
        const userResponse = await axiosInstance.get("/auth/me");
        setCandidateInfo(userResponse.data);

        // Get applications for this candidate only
        const appsResponse = await axiosInstance.get(`/recruitment/applications/candidate/${userId}`);
        console.log("📋 My applications:", appsResponse.data);
        setApplications(appsResponse.data);

        // Get offers for this candidate only
        const offersResponse = await axiosInstance.get(`/recruitment/offers/candidate/${userId}`);
        console.log("💼 My offers:", offersResponse.data);
        setOffers(offersResponse.data);

      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <div className={styles.loading}>Loading your dashboard...</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>My Candidate Dashboard</h1>
      <div className={styles.fullLine}></div>

      {/* Welcome Section */}
      {candidateInfo && (
        <div className={styles.welcomeSection}>
          <h2>Welcome back!</h2>
          <p>Email: {candidateInfo.email}</p>
          <p>Status: {candidateInfo.status}</p>
        </div>
      )}

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        <Link href="/careers" className={styles.actionButton}>
          Browse Jobs
        </Link>
        <Link href="/candidate/profile" className={styles.actionButton}>
          My Profile
        </Link>
      </div>

      {/* My Applications Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>My Applications</h2>
        
        {applications.length === 0 ? (
          <div className={styles.emptyState}>
            <p>You haven't applied to any jobs yet.</p>
            <Link href="/career" className={styles.browseLink}>
              Browse available positions →
            </Link>
          </div>
        ) : (
          <div className={styles.cardGrid}>
            {applications.map((app) => (
              <div key={app._id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3>Application #{app._id.slice(-6)}</h3>
                  <span className={`${styles.statusBadge} ${styles[app.status]}`}>
                    {app.status}
                  </span>
                </div>
                
                <div className={styles.cardBody}>
                  <p>
                    <strong>Position:</strong>{" "}
                    {app.requisitionId?.templateId?.title || "N/A"}
                  </p>
                  <p>
                    <strong>Location:</strong>{" "}
                    {app.requisitionId?.location || "N/A"}
                  </p>
                  <p>
                    <strong>Current Stage:</strong> {app.currentStage}
                  </p>
                  <p>
                    <strong>Applied:</strong>{" "}
                    {app.appliedDate
                      ? new Date(app.appliedDate).toLocaleDateString()
                      : "N/A"}
                  </p>
                  {app.assignedHr && (
                    <p>
                      <strong>HR Contact:</strong>{" "}
                      {typeof app.assignedHr === 'object' 
                        ? `${app.assignedHr.firstName} ${app.assignedHr.lastName}`
                        : app.assignedHr}
                    </p>
                  )}
                </div>

                <div className={styles.cardFooter}>
                
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Offers Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>My Job Offers</h2>
        
        {offers.length === 0 ? (
          <div className={styles.emptyState}>
            <p>You don't have any job offers yet.</p>
          </div>
        ) : (
          <div className={styles.cardGrid}>
            {offers.map((offer) => (
              <div key={offer._id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3>Job Offer</h3>
                  <span className={`${styles.statusBadge} ${styles[offer.finalStatus]}`}>
                    {offer.finalStatus}
                  </span>
                </div>
                
                <div className={styles.cardBody}>
                  <p>
                    <strong>Position:</strong> {offer.role || "N/A"}
                  </p>
                  <p>
                    <strong>Salary:</strong>{" "}
                    {offer.grossSalary
                      ? `$${offer.grossSalary.toLocaleString()}`
                      : "N/A"}
                  </p>
                  {offer.signingBonus && (
                    <p>
                      <strong>Signing Bonus:</strong> ${offer.signingBonus.toLocaleString()}
                    </p>
                  )}
                  <p>
                    <strong>Your Response:</strong>{" "}
                    <span className={styles[offer.applicantResponse]}>
                      {offer.applicantResponse}
                    </span>
                  </p>
                  <p>
                    <strong>Deadline:</strong>{" "}
                    {offer.deadline
                      ? new Date(offer.deadline).toLocaleDateString()
                      : "N/A"}
                  </p>
                  {offer.benefits && offer.benefits.length > 0 && (
                    <p>
                      <strong>Benefits:</strong> {offer.benefits.join(", ")}
                    </p>
                  )}
                </div>

                <div className={styles.cardFooter}>
                
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}