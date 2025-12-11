"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../page.module.css";
import Link from "next/link";

type OnboardingTask = {
  _id: string;
  title: string;
  description?: string;
  status: string;
};

type OnboardingFeedback = {
  _id: string;
  rating: number;
  comment: string;
  createdAt?: string;
};

type TaskDetailsProps = {
  params: {
    taskId: string;
  };
};

export default function TaskDetails({ params }: TaskDetailsProps) {
  const { taskId } = params;

  const [task, setTask] = useState<OnboardingTask | null>(null);
  const [feedback, setFeedback] = useState<OnboardingFeedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [taskRes, feedbackRes] = await Promise.all([
          axiosInstance.get<OnboardingTask>(`/onboarding/tasks/${taskId}`),
          axiosInstance.get<OnboardingFeedback[]>(
            `/onboarding/tasks/${taskId}/feedback`
          ),
        ]);

        setTask(taskRes.data);
        setFeedback(feedbackRes.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [taskId]);

  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (!task) {
    return <p>Task not found.</p>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Task Details</h1>
      <div className={styles.fullLine} />

      <div className={styles.card}>
        <p>
          <strong>ID:</strong> {task._id}
        </p>
        <p>
          <strong>Title:</strong> {task.title}
        </p>
        {task.description && (
          <p>
            <strong>Description:</strong> {task.description}
          </p>
        )}
        <p>
          <strong>Status:</strong> {task.status}
        </p>

        <Link
          href={`/hr/onboarding/${taskId}/feedback`}
          className={styles.updateBtn}
          style={{ marginTop: "10px", display: "inline-block" }}
        >
          Add Feedback
        </Link>
      </div>

      <h2 style={{ marginTop: "20px" }}>Feedback</h2>

      {feedback.length === 0 && <p>No feedback yet.</p>}

      {feedback.map((f) => (
        <div key={f._id} className={styles.card}>
          <p>
            <strong>Rating:</strong> {f.rating}/5
          </p>
          <p>{f.comment}</p>
          {f.createdAt && (
            <p style={{ fontSize: "12px", color: "#555", marginTop: "4px" }}>
              {new Date(f.createdAt).toLocaleString()}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
