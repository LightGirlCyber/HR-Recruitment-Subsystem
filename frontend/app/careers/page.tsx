"use client";
import Link from "next/link";
import styles from "./page.module.css";
import { useEffect, useRef, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import SearchForm from "@/component/search-form";

export default function CareerPage() {
  const [searchResult, setSearchResult] = useState<{
    type: "requisition";
    data: any;
  } | null>(null);

  const [searchError, setSearchError] = useState<string | null>(null);
  const searchResultRef = useRef<HTMLDivElement>(null);
  const [requisitions, setRequisitions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all published requisitions
  useEffect(() => {
    async function loadAll() {
      try {
        const reqsResponse = await axiosInstance.get("/recruitment/requisitions");
        const publishedReqs = reqsResponse.data.filter(
          (req: any) => req.publishStatus === "published"
        );
        setRequisitions(publishedReqs);
      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  // Smooth scrolling after search
  useEffect(() => {
    if (searchResult && searchResultRef.current) {
      setTimeout(() => {
        searchResultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    }
  }, [searchResult]);

  // Search
  const handleSearch = async (id: string, type: "requisition") => {
    setSearchError(null);
    setSearchResult(null);
    setLoading(true);

    try {
      const response = await axiosInstance.get(`/recruitment/requisitions/${id}`);
      const data = response.data;

      if (!data || !data._id) throw new Error("Invalid data received");

      setSearchResult({ type, data });
    } catch (err) {
      console.error("Search error:", err);
      setSearchError(`Requisition not found with ID: ${id}`);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchResult(null);
    setSearchError(null);
  };

  if (loading && !searchResult) {
    return <div className={styles.loading}>Loading...</div>;
  }

  // Determine what to display based on search result
  const displayRequisitions =
    searchResult?.type === "requisition" && searchResult?.data
      ? [searchResult.data]
      : requisitions || [];

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Company career page</h1>
      <div className={styles.fullLine}></div>

      {/* Search Form */}
      <SearchForm onSearch={handleSearch as (id: string, type: "requisition" | "template") => void} />

      {/* Search Results Info */}
      {searchResult && searchResult.data && (
        <div className={styles.searchInfo}>
          <p>
            Showing search result for requisition:{" "}
            <strong>{searchResult.data._id}</strong>
          </p>
          <button onClick={clearSearch} className={styles.clearButton}>
            ✕ Clear Search
          </button>
        </div>
      )}

      {/* Search Error */}
      {searchError && (
        <div className={styles.errorBanner}>
          <p>{searchError}</p>
          <button onClick={clearSearch} className={styles.clearButton}>
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* ONLY SHOW REQUISITIONS */}

      {loading && <p>Loading...</p>}

      {!loading && displayRequisitions.length === 0 && (
        <p>No published requisitions found.</p>
      )}

      {displayRequisitions.map((req) => (
        <div
          key={req._id}
          className={`${styles.card} ${
            searchResult?.data?._id === req._id ? styles.highlight : ""
          }`}
          ref={
            searchResult?.data?._id === req._id ? searchResultRef : null
          }
          style={{
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "6px",
            marginBottom: "10px",
          }}
        >
          <p>
            <strong>ID:</strong> {req._id}
          </p>
          <p>
            <strong>Title:</strong> {req.templateId?.title}
          </p>
          <p>
            <strong>Status:</strong> {req.publishStatus}
          </p>
          <p>
            <strong>Location:</strong> {req.location}
          </p>
          <p>
            <strong>Openings:</strong> {req.openings}
          </p>
          <p>
            <strong>Requisition ID:</strong> {req.requisitionId}
          </p>

          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
            <Link href="/careers/applications/" className={styles.sidebarItem}>Apply</Link>
          </div>
        </div>
      ))}

      {/* Action links
      <Link href="/page9" style={{ gridColumn: "span 2" }}>
        Apply
      </Link>
       */}
    </div>
  );
}