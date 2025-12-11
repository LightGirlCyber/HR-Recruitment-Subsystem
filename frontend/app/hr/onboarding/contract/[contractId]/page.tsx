"use client";

import React, { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../../page.module.css";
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

interface ContractDetailsProps {
  params: {
    contractId: string;
  };
}

export default function ContractDetailsPage({ params }: ContractDetailsProps) {
  const { contractId } = params;

  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await axiosInstance.get<Contract>(
          `/recruitment/onboarding/contracts/${contractId}`
        );
        setContract(response.data);
      } catch (error: unknown) {
        console.error("Error loading contract:", error);
        setErrorMsg("Failed to load contract.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [contractId]);

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (errorMsg) {
    return <div className={styles.error}>{errorMsg}</div>;
  }

  if (!contract) {
    return <div className={styles.error}>Contract not found.</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Contract Details</h1>

      <Link href="/hr/onboarding/contracts" className={styles.updateBtn}>
        ← Back to contracts list
      </Link>

      <div className={styles.card}>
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
        {contract.baseSalary !== undefined && (
          <p>
            <strong>Base Salary:</strong> {contract.baseSalary}{" "}
            {contract.currency ?? ""}
          </p>
        )}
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
      </div>
    </div>
  );
}
