"use client";
import Link from "next/link";
import styles from './page.module.css';
import { useEffect, useRef, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import ConfirmDialog from "@/component/ConfirmDialog";
import SearchFormInterview from "./SearchFormInterview";

export default function InterviewDashboardPage() {
  const [searchResult, setSearchResult] = useState<{
    type: 'interview';
    data: any;
  } | null>(null);

  const [searchError, setSearchError] = useState<string | null>(null);
  const searchResultRef = useRef<HTMLDivElement>(null);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    id: '',
    title: '',
    type: 'interview' as 'interview'
  });
 
  //load all interviews
  useEffect(() => {
    async function loadAll() {
      try {
        const response = await axiosInstance.get("/recruitment/interviews");
        setInterviews(response.data);
      } catch (err) {
        console.error("Error loading interviews:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAll();
  }, []);

  //smooth searching
  useEffect(() => {
    if (searchResult && searchResultRef.current) {
      setTimeout(() => {
        searchResultRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 100);
    }
  }, [searchResult]);

  //delete
  const handleDeleteClick = (id: string, title: string) => {
    setConfirmDialog({ isOpen: true, id, title, type: 'interview' });
  };

  const handleConfirmDelete = async () => {
    try {
      await axiosInstance.delete(`/recruitment/interviews/${confirmDialog.id}`);
      setInterviews(interviews.filter(i => i._id !== confirmDialog.id));
      alert('Deleted successfully!');
      
      if (searchResult?.data?._id === confirmDialog.id) {
        clearSearch();
      }
    } catch (err: any) {
      alert(`Failed to delete: ${err.message}`);
    } finally {
      setConfirmDialog({ isOpen: false, id: '', title: '', type: 'interview' });
    }
  };

  //search
  const handleSearch = async (id: string, type: 'interview') => {
    setSearchError(null);
    setSearchResult(null);
    setLoading(true);

    try {
      const response = await axiosInstance.get(`/recruitment/interviews/${id}`);
      const data = response.data;
      console.log('Search result:', data);
      
      if (!data || !data._id) {
        throw new Error('Invalid data received');
      }
      
      setSearchResult({ type, data });
    } catch (err: any) {
      console.error("Search error:", err);
      setSearchError(`Interview not found with ID: ${id}`);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchResult(null);
    setSearchError(null);
  };

  if (loading && !searchResult) return <div className={styles.loading}>Loading...</div>;

  // Determine what to display based on search
  const displayInterviews = searchResult?.data
    ? [searchResult.data] 
    : interviews;
 
  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Interviews Dashboard</h1>
      <div className={styles.fullLine}></div>

      {/* Search Form */}
      <SearchFormInterview onSearch={handleSearch} />

      {/* Search Results Info */}
      {searchResult && searchResult.data && (
        <div className={styles.searchInfo}>
          <p>
            Showing search result for interview: <strong>{searchResult.data._id}</strong>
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
     
      {/* Show Interviews */}
      <>
        <h1>Interviews</h1>

        {loading && <p>Loading...</p>}

        {!loading && displayInterviews.length === 0 && (
          <p>No interviews found.</p>
        )}

        {displayInterviews.map((interview) => (
          <div
            key={interview._id} 
            className={`${styles.card} ${searchResult?.data?._id === interview._id ? styles.highlight : ''}`}
            ref={searchResult?.data?._id === interview._id ? searchResultRef : null}
            style={{
              padding: "10px",
              border: "1px solid #ddd",
              borderRadius: "6px",
              marginBottom: "10px",
            }}
          >
             <p><strong>ID:</strong> {interview._id}</p>
              <p><strong>Application ID:</strong> {interview.applicationId}</p>
              <p><strong>Stage:</strong> {interview.stage}</p>
              <p><strong>Scheduled Date:</strong> {interview.scheduledDate ? new Date(interview.scheduledDate).toLocaleDateString() : 'N/A'}</p>
              <p><strong>Method:</strong> {interview.method || 'N/A'}</p>
              <p><strong>Status:</strong> {interview.status}</p>
              <p><strong>Panel Members:</strong> {interview.panel?.length > 0 ? interview.panel.join(', ') : 'N/A'}</p>
              <p><strong>Video Link:</strong> {interview.videoLink || 'N/A'}</p>
              <p><strong>Calendar Event ID:</strong> {interview.calendarEventId || 'N/A'}</p>
              <p><strong>Feedback ID:</strong> {interview.feedbackId || 'N/A'}</p>
              <p><strong>Candidate Feedback:</strong> {interview.candidateFeedback || 'N/A'}</p>
                          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <Link
                href={`/hr/interviews/${interview._id}/update`}
                className={styles.updateBtn}
              >
                Update
              </Link>

              {/*<button 
                onClick={() => handleDeleteClick(
                  interview._id, 
                  `Interview ${interview._id}`,
                )}
                className={styles.deleteBtn}
              >
                Delete
              </button>*/}
            </div>
          </div>
        ))}
      </>

      {/* Action links */}
      <Link href="/hr/interviews/create" className={styles.sidebarItem}>Create Interview</Link>
      <Link href="/hr/dashboard">Back to Dashboard</Link>
      <Link href="/hr/feedback">add feedback</Link>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title="Confirm Delete"
        message={`Are you sure you want to delete "${confirmDialog.title}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDialog({ isOpen: false, id: '', title: '', type: 'interview' })}
      />
    </div>
  );
}