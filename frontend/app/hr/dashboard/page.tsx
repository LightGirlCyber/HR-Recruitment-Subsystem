"use client";

import Link from "next/link";
import styles from './page.module.css';
import { useEffect, useState } from "react";
import { getAllRequisitions } from "@/lib/api/recruitment";

export default function hrDashboardPage() {
 const [requisitions , setRequisitions] = useState<any[]>([]);
 const [loading , setLoading] = useState(true);
 
 // Load requisitions on page load
  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getAllRequisitions();
        setRequisitions(data);   // store the results in state
      } catch (err) {
        console.error("Error fetching requisitions:", err);
      }
      setLoading(false);
    }

    fetchData();
  }, []); // empty array = run ONLY ONCE

  
 
 
  return (
    <div className={styles.container}>
    
    <h1 className={styles.pageTitle}>Job template & requisitions</h1>
    <div className={styles.fullLine}></div>
     
      <h1>All Job Requisitions</h1>

      {loading && <p>Loading...</p>}

      {!loading && requisitions.length === 0 && (
        <p>No requisitions found.</p>
      )}

      {requisitions.map((req) => (
        <div
          key={req._id}
          style={{
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "6px",
            marginBottom: "10px",
          }}
        >
          <p><strong>ID:</strong> {req._id}</p>
          <p><strong>Title:</strong> {req.templateId?.title}</p>
          <p><strong>Status:</strong> {req.publishStatus}</p>
          <p><strong>location:</strong> { req.location}</p>
          <p><strong>openings:</strong> {req.openings}</p>
          <p><strong>requisition ID:</strong> {req.requisitionId}</p>



        </div>
      ))}
     
      <Link href="/page2" className={styles.sidebarItem}>create job requisition</Link>
      

      <Link href="/page3">create job template</Link>

      <Link href="/page4"></Link>

      <Link href="/page5"></Link>

      <Link href="/page9" style={{ gridColumn: 'span 2' }}>View Candidate Applications</Link>

    </div>
  );
}