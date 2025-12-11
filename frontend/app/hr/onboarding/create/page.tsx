"use client";

import React, { useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../page.module.css"; // reuse same CSS as list page
import Link from "next/link";

type OnboardingStatus = "pending" | "in-progress" | "completed";

interface CreateTaskForm {
  title: string;
  description: string;
  assignedTo: string; // employeeId
  dueDate: string;
  status: OnboardingStatus;
}

export default function CreateOnboardingTaskPage() {
  const [form, setForm] = useState<CreateTaskForm>({
    title: "",
    description: "",
    assignedTo: "",
    dueDate: "",
    status: "pending",
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const payload = {
        title: form.title,
        description: form.description,
        assignedTo: form.assignedTo,
        dueDate: form.dueDate || undefined,
        status: form.status,
      };

      await axiosInstance.post("/onboarding/tasks", payload);

      setSuccessMsg("Onboarding task created successfully.");
      setForm({
        title: "",
        description: "",
        assignedTo: "",
        dueDate: "",
        status: "pending",
      });
    } catch (error: unknown) {
      console.error("Error creating onboarding task:", error);
      setErrorMsg("Failed to create onboarding task.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Create Onboarding Task</h1>

      <p className={styles.subtitle}>
        HR uses this page to create onboarding tasks for new employees.
      </p>

      <Link href="/hr/onboarding" className={styles.updateBtn}>
         + Create new onboarding task
      </Link>

      {successMsg && <div className={styles.success}>{successMsg}</div>}
      {errorMsg && <div className={styles.error}>{errorMsg}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="Submit hiring documents"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="assignedTo">Employee ID *</label>
            <input
              id="assignedTo"
              name="assignedTo"
              type="text"
              required
              value={form.assignedTo}
              onChange={handleChange}
              placeholder="EMP001"
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Employee must submit all required hiring documents."
            className={styles.textarea}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="dueDate">Due Date</label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? "Saving..." : "Create Task"}
        </button>
      </form>
    </div>
  );
}
