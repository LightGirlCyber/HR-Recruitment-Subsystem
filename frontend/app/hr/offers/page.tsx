"use client";
import Link from "next/link";
import styles from './page.module.css';
import { useEffect, useRef, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import ConfirmDialog from "@/component/ConfirmDialog";
import SearchFormOffer from "./SearchFormOffer";

export default function OfferDashboardPage() {
  const [searchResult, setSearchResult] = useState<{
    type: 'offer';
    data: any;
  } | null>(null);

  const [searchError, setSearchError] = useState<string | null>(null);
  const searchResultRef = useRef<HTMLDivElement>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    id: '',
    title: '',
    type: 'offer' as 'offer'
  });
 
  //load all offers
  useEffect(() => {
    async function loadAll() {
      try {
        const response = await axiosInstance.get("/recruitment/offers");
        setOffers(response.data);
      } catch (err) {
        console.error("Error loading offers:", err);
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
    setConfirmDialog({ isOpen: true, id, title, type: 'offer' });
  };

  const handleConfirmDelete = async () => {
    try {
      await axiosInstance.delete(`/recruitment/offers/${confirmDialog.id}`);
      setOffers(offers.filter(o => o._id !== confirmDialog.id));
      alert('Deleted successfully!');
      
      if (searchResult?.data?._id === confirmDialog.id) {
        clearSearch();
      }
    } catch (err: any) {
      alert(`Failed to delete: ${err.message}`);
    } finally {
      setConfirmDialog({ isOpen: false, id: '', title: '', type: 'offer' });
    }
  };

  //search
  const handleSearch = async (id: string, type: 'offer') => {
    setSearchError(null);
    setSearchResult(null);
    setLoading(true);

    try {
      const response = await axiosInstance.get(`/recruitment/offers/${id}`);
      const data = response.data;
      console.log('Search result:', data);
      
      if (!data || !data._id) {
        throw new Error('Invalid data received');
      }
      
      setSearchResult({ type, data });
    } catch (err: any) {
      console.error("Search error:", err);
      setSearchError(`Offer not found with ID: ${id}`);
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
  const displayOffers = searchResult?.data
    ? [searchResult.data] 
    : offers;
 
  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>Job Offers Dashboard</h1>
      <div className={styles.fullLine}></div>

      {/* Search Form */}
      <SearchFormOffer onSearch={handleSearch} />

      {/* Search Results Info */}
      {searchResult && searchResult.data && (
        <div className={styles.searchInfo}>
          <p>
            Showing search result for offer: <strong>{searchResult.data._id}</strong>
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
     
      {/* Show Offers */}
      <>
        <h1>Job Offers</h1>

        {loading && <p>Loading...</p>}

        {!loading && displayOffers.length === 0 && (
          <p>No offers found.</p>
        )}

        {displayOffers.map((offer) => (
          <div
            key={offer._id} 
            className={`${styles.card} ${searchResult?.data?._id === offer._id ? styles.highlight : ''}`}
            ref={searchResult?.data?._id === offer._id ? searchResultRef : null}
            style={{
              padding: "10px",
              border: "1px solid #ddd",
              borderRadius: "6px",
              marginBottom: "10px",
            }}
          >
            <p><strong>ID:</strong> {offer._id || 'N/A'}</p>
            
            {/* ObjectId references - may be populated or just IDs */}
            <p><strong>Application ID:</strong> {
              offer.applicationId 
                ? (typeof offer.applicationId === 'object' ? offer.applicationId._id : offer.applicationId)
                : 'N/A'
            }</p>
            <p><strong>Candidate ID:</strong> {
              offer.candidateId 
                ? (typeof offer.candidateId === 'object' ? offer.candidateId._id : offer.candidateId)
                : 'N/A'
            }</p>
            <p><strong>HR Employee ID:</strong> {
              offer.hrEmployeeId 
                ? (typeof offer.hrEmployeeId === 'object' ? offer.hrEmployeeId._id : offer.hrEmployeeId)
                : 'N/A'
            }</p>
            
            {/* Basic Info */}
            <p><strong>Role:</strong> {offer.role || 'N/A'}</p>
            <p><strong>Content:</strong> {offer.content || 'N/A'}</p>
            
            {/* Compensation */}
            <p><strong>Gross Salary:</strong> {offer.grossSalary ? `$${offer.grossSalary.toLocaleString()}` : 'N/A'}</p>
            <p><strong>Signing Bonus:</strong> {offer.signingBonus ? `$${offer.signingBonus.toLocaleString()}` : 'N/A'}</p>
            <p><strong>Benefits:</strong> {
              offer.benefits && Array.isArray(offer.benefits) && offer.benefits.length > 0
                ? offer.benefits.join(', ')
                : 'N/A'
            }</p>
            <p><strong>Conditions:</strong> {offer.conditions || 'N/A'}</p>
            <p><strong>Insurances:</strong> {offer.insurances || 'N/A'}</p>
            
            {/* Dates */}
            <p><strong>Deadline:</strong> {offer.deadline ? new Date(offer.deadline).toLocaleDateString() : 'N/A'}</p>
            <p><strong>Candidate Signed At:</strong> {offer.candidateSignedAt ? new Date(offer.candidateSignedAt).toLocaleDateString() : 'Not Signed'}</p>
            <p><strong>HR Signed At:</strong> {offer.hrSignedAt ? new Date(offer.hrSignedAt).toLocaleDateString() : 'Not Signed'}</p>
            <p><strong>Manager Signed At:</strong> {offer.managerSignedAt ? new Date(offer.managerSignedAt).toLocaleDateString() : 'Not Signed'}</p>
            
            {/* Status */}
            <p><strong>Applicant Response:</strong> {offer.applicantResponse || 'N/A'}</p>
            <p><strong>Final Status:</strong> {offer.finalStatus || 'N/A'}</p>
            
            {/* Approvers */}
            <p><strong>Approvers:</strong> {
              offer.approvers && Array.isArray(offer.approvers) && offer.approvers.length > 0
                ? `${offer.approvers.length} approver(s)`
                : 'No approvers'
            }</p>

            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <Link
                href={`/hr/offers/${offer._id}/update`}
                className={styles.updateBtn}
              >
                Update
              </Link>

              {/*<button 
                onClick={() => handleDeleteClick(
                  offer._id, 
                  `Offer ${offer._id}`,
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
      <Link href="/hr/offers/create" className={styles.sidebarItem}>Create Offer</Link>
      <Link href="/hr/dashboard">Back to Dashboard</Link>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title="Confirm Delete"
        message={`Are you sure you want to delete "${confirmDialog.title}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDialog({ isOpen: false, id: '', title: '', type: 'offer' })}
      />
    </div>
  );
}