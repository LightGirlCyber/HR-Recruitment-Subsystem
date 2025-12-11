"use client";

import React, { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../../page.module.css";
import Link from "next/link";

type OnboardingStatus = "pending" | "in-progress" | "completed";

interface OnboardingTask {
  _id: string;
  title: string;
  description?: string;
  status: OnboardingStatus | string;
  dueDate?: string;
  assignedTo?: string;
}

interface EditPageProps {
  params: {
    taskId: string;
  };
}

export default function EditOnboardingTaskPage({ params }: EditPageProps) {
  const { taskId } = params;

  const [task, setTask] = useState<OnboardingTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await axiosInstance.get<OnboardingTask>(
          `/onboarding/tasks/${taskId}`
        );
        setTask(response.data);
      } catch (error: unknown) {
        console.error("Error loading task:", error);
        setErrorMsg("Failed to load task.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [taskId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const payload = {
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueDate || undefined,
      };

      await axiosInstance.put(`/onboarding/tasks/${taskId}`, payload);

      setSuccessMsg("Task updated successfully.");
    } catch (error: unknown) {
      console.error("Error updating task:", error);
      setErrorMsg("Failed to update task.");
    } finally {
      setSaving(false);
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    if (!task) return;
    const { name, value } = e.target;
    setTask((prev) =>
      prev
        ? {
            ...prev,
            [name]: value,
          }
        : prev
    );
  }

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (!task) {
    return <div className={styles.error}>Task not found.</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Edit Onboarding Task</h1>

      <Link
  href={`/hr/onboarding/${task._id}/edit`}
  className={styles.updateBtn}
>
  Edit task
</Link>

      {successMsg && <div className={styles.success}>{successMsg}</div>}
      {errorMsg && <div className={styles.error}>{errorMsg}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            name="title"
            type="text"
            value={task.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={task.description || ""}
            onChange={handleChange}
            className={styles.textarea}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={task.status}
              onChange={handleChange}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="dueDate">Due Date</label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              value={task.dueDate ? task.dueDate.slice(0, 10) : ""}
              onChange={handleChange}
            />
          </div>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
