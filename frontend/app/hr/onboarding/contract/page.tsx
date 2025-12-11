"use client";

import React, { useEffect, useRef, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../page.module.css";
import Link from "next/link";

interface Contract {
  _id: string;
  employeeId: string;
  contractId?: string;
  status: string;
  startDate?: string;
  endDate?: string;
  baseSalary?: number;
  currency?: string;
}

export default function ContractsListPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchId, setSearchId] = useState("");
  const [searchResult, setSearchResult] = useState<Contract | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchResultRef = useRef<HTMLDivElement | null>(null);

  // load all contracts for HR
  useEffect(() => {
    const load = async () => {
      try {
        // 🔁 adjust this route only if your backend uses a different path
        const response = await axiosInstance.get<Contract[]>(
          "/recruitment/onboarding/contracts"
        );
        setContracts(response.data);
      } catch (error: unknown) {
        console.error("Error loading contracts:", error);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  // scroll to highlighted card after a successful search
  useEffect(() => {
    if (searchResult && searchResultRef.current) {
      const node = searchResultRef.current;
      setTimeout(() => {
        node.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  }, [searchResult]);

  async function handleSearch(id: string) {
    if (!id.trim()) return;

    setSearchError(null);
    setSearchResult(null);
    setLoading(true);

    try {
      const response = await axiosInstance.get<Contract>(
        `/recruitment/onboarding/contracts/${id}`
      );
      setSearchResult(response.data);
    } catch (error: unknown) {
      console.error("Error searching contract:", error);
      setSearchError(`Contract not found with ID: ${id}`);
    } finally {
      setLoading(false);
    }
  }

  function clearSearch() {
    setSearchError(null);
    setSearchResult(null);
    setSearchId("");
  }

  if (loading && !searchResult) {
    return <div className={styles.loading}>Loading...</div>;
  }

  const displayContracts = searchResult ? [searchResult] : contracts;

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Employment Contracts</h1>
      <div className={styles.fullLine} />

      {/* search bar */}
      <div style={{ marginBottom: "10px", display: "flex", gap: "10px" }}>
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
        <button
          type="button"
          className={styles.updateBtn}
          onClick={() => void handleSearch(searchId)}
        >
          Search
        </button>
        <button
          type="button"
          className={styles.clearButton}
          onClick={clearSearch}
        >
          Clear
        </button>
      </div>

      {/* create contract */}
      <Link href="/hr/onboarding/contract" className={styles.updateBtn}>
        + Create new contract
      </Link>

      {/* search info + errors */}
      {searchResult && (
        <div className={styles.searchInfo}>
          <p>
            Showing result for contract: <strong>{searchResult._id}</strong>
          </p>
        </div>
      )}

      {searchError && (
        <div className={styles.errorBanner}>
          <p>{searchError}</p>
          <button onClick={clearSearch} className={styles.clearButton}>
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* contract cards */}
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
          {contract.contractId && (
            <p>
              <strong>Contract ID:</strong> {contract.contractId}
            </p>
          )}
          <p>
            <strong>Status:</strong> {contract.status}
          </p>
          {contract.startDate && (
            <p>
              <strong>Start:</strong>{" "}
              {new Date(contract.startDate).toLocaleDateString()}
            </p>
          )}
          {contract.endDate && (
            <p>
              <strong>End:</strong>{" "}
              {new Date(contract.endDate).toLocaleDateString()}
            </p>
          )}

          <div style={{ marginTop: "10px" }}>
            <Link
              href={`/hr/onboarding/contract/${contract._id}`}
              className={styles.updateBtn}
            >
              View details
            </Link>
          </div>
        </div>
      ))}

      {!loading && displayContracts.length === 0 && (
        <p>No contracts found.</p>
      )}
    </div>
  );
}
