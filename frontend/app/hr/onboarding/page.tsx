"use client";

import { useEffect, useRef, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "./page.module.css";
import Link from "next/link";

type Contract = {
  _id: string;
  employeeId: string;
  position?: string;
  status: string;
  startDate?: string;
  endDate?: string;
};

export default function ContractPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchResult, setSearchResult] = useState<Contract | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchId, setSearchId] = useState("");

  const searchResultRef = useRef<HTMLDivElement | null>(null);

  // 🔹 Load all contracts for logged-in employee / HR
  useEffect(() => {
    const load = async () => {
      try {
        // ⚠️ Adjust this path to match your backend route if needed
        const response = await axiosInstance.get<Contract[]>(
          "/onboarding/contracts/my"
        );
        setContracts(response.data);
      } catch (error) {
        console.error("Error loading contracts:", error);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  // 🔹 Smooth scroll to highlighted contract
  useEffect(() => {
    if (searchResult && searchResultRef.current) {
      const node = searchResultRef.current;
      setTimeout(() => {
        node.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  }, [searchResult]);

  // 🔹 Search contract by ID
  const handleSearch = async (id: string) => {
    if (!id.trim()) return;

    setSearchError(null);
    setSearchResult(null);
    setLoading(true);

    try {
      // ⚠️ Adjust this path to your real backend route
      const response = await axiosInstance.get<Contract>(
        `/onboarding/contracts/${id}`
      );
      setSearchResult(response.data);
    } catch {
      setSearchError(`Contract not found with ID: ${id}`);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchError(null);
    setSearchResult(null);
    setSearchId("");
  };

  if (loading && !searchResult) {
    return <div className={styles.loading}>Loading...</div>;
  }

  const displayContracts = searchResult ? [searchResult] : contracts;

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Employment Contracts</h1>
      <div className={styles.fullLine} />

      {/* Search input */}
      <div style={{ marginBottom: "15px" }}>
        <input
          placeholder="Search contract by ID"
          className={styles.searchInput}
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleSearch(searchId);
            }
          }}
        />
      </div>

      {/* Search result info */}
      {searchResult && (
        <div className={styles.searchInfo}>
          <p>
            Showing result for contract: <strong>{searchResult._id}</strong>
          </p>
          <button onClick={clearSearch} className={styles.clearButton}>
            ✕ Clear Search
          </button>
        </div>
      )}

      {/* Search error */}
      {searchError && (
        <div className={styles.errorBanner}>
          <p>{searchError}</p>
          <button onClick={clearSearch} className={styles.clearButton}>
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* Contract cards */}
      {displayContracts.map((contract) => (
        <div
          key={contract._id}
          ref={searchResult?._id === contract._id ? searchResultRef : null}
          className={`${styles.card} ${
            searchResult?._id === contract._id ? styles.highlight : ""
          }`}
        >
          <p>
            <strong>ID:</strong> {contract._id}
          </p>
          <p>
            <strong>Employee ID:</strong> {contract.employeeId}
          </p>
          {contract.position && (
            <p>
              <strong>Position:</strong> {contract.position}
            </p>
          )}
          <p>
            <strong>Status:</strong> {contract.status}
          </p>
          {contract.startDate && (
            <p>
              <strong>Start Date:</strong>{" "}
              {new Date(contract.startDate).toLocaleDateString()}
            </p>
          )}
          {contract.endDate && (
            <p>
              <strong>End Date:</strong>{" "}
              {new Date(contract.endDate).toLocaleDateString()}
            </p>
          )}

          <div style={{ marginTop: "10px" }}>
            {/* if you have a details page for contract */}
            <Link
              href={`/hr/contract/${contract._id}`}
              className={styles.updateBtn}
            >
              View details
            </Link>
          </div>
        </div>
      ))}

      {!loading && displayContracts.length === 0 && <p>No contracts found.</p>}
    </div>
  );
}
