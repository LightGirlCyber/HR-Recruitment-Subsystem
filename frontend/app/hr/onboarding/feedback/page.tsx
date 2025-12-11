"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";
import styles from "../../page.module.css";

type FeedbackPageProps = {
  params: {
    taskId: string;
  };
};

export default function FeedbackForm({ params }: FeedbackPageProps) {
  const { taskId } = params;
  const router = useRouter();

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      await axiosInstance.post(`/onboarding/tasks/${taskId}/feedback`, {
        rating,
        comment,
      });

      alert("Feedback submitted!");
      router.push(`/hr/onboarding/${taskId}`);
    } catch (error) {
      console.error(error);
      alert("Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Add Feedback</h1>
      <div className={styles.fullLine} />

      <form onSubmit={submit} className={styles.card}>
        <p>
          <strong>Rating (1–5)</strong>
        </p>
        <input
          type="number"
          min={1}
          max={5}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        />

        <p style={{ marginTop: "10px" }}>
          <strong>Comment</strong>
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          style={{ width: "100%", minHeight: "80px" }}
        />

        <button
          type="submit"
          className={styles.updateBtn}
          style={{ marginTop: "15px" }}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
 