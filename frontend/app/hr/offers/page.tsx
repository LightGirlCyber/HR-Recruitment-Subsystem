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
  const [contractMap, setContractMap] = useState<Record<string, any>>({});
  const [documentMap, setDocumentMap] = useState<Record<string, any>>({});
  
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    id: '',
    title: '',
    type: 'offer' as 'offer' | 'document'
  });

  // Determine what to display based on search - MOVED UP BEFORE USE
  const displayOffers = searchResult?.data
    ? [searchResult.data] 
    : offers;
 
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

  // Load contracts for all offers
  useEffect(() => {
    async function loadContracts() {
      try {
        const response = await axiosInstance.get('/onboarding/contracts');
        const allContracts = response.data;
        
        // Create a map of offerId -> contract
        const map: Record<string, any> = {};
        allContracts.forEach((contract: any) => {
          if (contract.offerId) {
            // Extract the actual ID string from the offerId object
            const offerIdKey = contract.offerId._id || contract.offerId;
            map[offerIdKey] = contract;
          }
        });
        
        setContractMap(map);
      } catch (err) {
        console.error("Error loading contracts:", err);
      }
    }

    if (offers.length > 0) {
      loadContracts();
    }
  }, [offers]);

  // Load documents (contract documents)
  useEffect(() => {
    async function loadDocuments() {
      try {
        const response = await axiosInstance.get('/onboarding/documents');
        const allDocuments = response.data;
        
        // Create a map of documentId -> document (only contract type)
        const map: Record<string, any> = {};
        allDocuments.forEach((doc: any) => {
          if (doc.type === 'contract') {
            const docIdKey = typeof doc._id === 'string' 
              ? doc._id 
              : doc._id.toString();
            
            map[docIdKey] = doc;
          }
        });
        
        setDocumentMap(map);
      } catch (err) {
        console.error("Error loading documents:", err);
      }
    }

    if (offers.length > 0) {
      loadDocuments();
    }
  }, [offers]);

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
  const handleDeleteClick = (id: string, title: string, type: 'offer' | 'document') => {
    setConfirmDialog({ isOpen: true, id, title, type });
  };

  const handleConfirmDelete = async () => {
    try {
      if (confirmDialog.type === 'document') {
        await axiosInstance.delete(`/onboarding/documents/${confirmDialog.id}`);
        // Refresh documents
        const response = await axiosInstance.get('/onboarding/documents');
        const allDocuments = response.data;
        const map: Record<string, any> = {};
        allDocuments.forEach((doc: any) => {
          if (doc.type === 'contract') {
            const docIdKey = typeof doc._id === 'string' ? doc._id : doc._id.toString();
            map[docIdKey] = doc;
          }
        });
        setDocumentMap(map);
        alert('Document deleted successfully!');
      } else {
        await axiosInstance.delete(`/recruitment/offers/${confirmDialog.id}`);
        setOffers(offers.filter(o => o._id !== confirmDialog.id));
        alert('Offer deleted successfully!');
        
        if (searchResult?.data?._id === confirmDialog.id) {
          clearSearch();
        }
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

        {displayOffers.map((offer) => {
          const offerIdKey = typeof offer._id === 'string' ? offer._id : offer._id.toString();
          const contract = contractMap[offerIdKey];
          
          let contractDocument = null;
          if (contract?.documentId) {
            const docIdKey = typeof contract.documentId === 'string' 
              ? contract.documentId 
              : (contract.documentId._id || contract.documentId.toString());
            
            contractDocument = documentMap[docIdKey];
          }
          
          return (
            <div
              key={offer._id}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr",
                gap: "20px",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                marginBottom: "10px",
              }}
              className={`${styles.card} ${searchResult?.data?._id === offer._id ? styles.highlight : ''}`}
              ref={searchResult?.data?._id === offer._id ? searchResultRef : null}
            >
              {/* Left side - Offer details */}
              <div>
                <p><strong>ID:</strong> {offer._id || 'N/A'}</p>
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
                <p><strong>Role:</strong> {offer.role || 'N/A'}</p>
                <p><strong>Content:</strong> {offer.content || 'N/A'}</p>
                <p><strong>Gross Salary:</strong> {offer.grossSalary ? `$${offer.grossSalary.toLocaleString()}` : 'N/A'}</p>
                <p><strong>Signing Bonus:</strong> {offer.signingBonus ? `$${offer.signingBonus.toLocaleString()}` : 'N/A'}</p>
                <p><strong>Benefits:</strong> {
                  offer.benefits && Array.isArray(offer.benefits) && offer.benefits.length > 0
                    ? offer.benefits.join(', ')
                    : 'N/A'
                }</p>
                <p><strong>Conditions:</strong> {offer.conditions || 'N/A'}</p>
                <p><strong>Insurances:</strong> {offer.insurances || 'N/A'}</p>
                <p><strong>Deadline:</strong> {offer.deadline ? new Date(offer.deadline).toLocaleDateString() : 'N/A'}</p>
                <p><strong>Candidate Signed At:</strong> {offer.candidateSignedAt ? new Date(offer.candidateSignedAt).toLocaleDateString() : 'Not Signed'}</p>
                <p><strong>HR Signed At:</strong> {offer.hrSignedAt ? new Date(offer.hrSignedAt).toLocaleDateString() : 'Not Signed'}</p>
                <p><strong>Manager Signed At:</strong> {offer.managerSignedAt ? new Date(offer.managerSignedAt).toLocaleDateString() : 'Not Signed'}</p>
                <p><strong>Applicant Response:</strong> {offer.applicantResponse || 'N/A'}</p>
                <p><strong>Final Status:</strong> {offer.finalStatus || 'N/A'}</p>
                <p><strong>Approvers:</strong> {
                  offer.approvers && Array.isArray(offer.approvers) && offer.approvers.length > 0
                    ? `${offer.approvers.length} approver(s)`
                    : 'No approvers'
                }</p>

                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                  <Link href={`/hr/offers/${offer._id}/update`} className={styles.updateBtn}>
                    Update Offer
                  </Link>
                </div>
              </div>

              {/* Middle - Contract Document box */}
              <div style={{
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "15px",
                backgroundColor: "#ffffff",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
              }}>
                <h3 style={{ 
                  margin: "0 0 15px 0", 
                  fontSize: "18px",
                  color: "#1f2937",
                  fontWeight: "600",
                  borderBottom: "2px solid #8b5cf6",
                  paddingBottom: "8px"
                }}>
                  Contract Document
                </h3>
                {contractDocument ? (
                  <div style={{
                    padding: "12px",
                    backgroundColor: "#f3e8ff",
                    borderRadius: "6px",
                    border: "1px solid #a78bfa",
                  }}>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#581c87" }}>
                      <strong>Document ID:</strong> {contractDocument._id}
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#581c87" }}>
                      <strong>Name:</strong> {contractDocument.documentName || 'N/A'}
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#581c87" }}>
                      <strong>Type:</strong> {contractDocument.type}
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#581c87" }}>
                      <strong>File Path:</strong> {contractDocument.filePath || 'N/A'}
                    </p>
                    
                    <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                      <Link
                        href={`/hr/documents/${contractDocument._id}/update`}
                        style={{
                          display: "inline-block",
                          padding: "6px 12px",
                          backgroundColor: "#8b5cf6",
                          color: "white",
                          borderRadius: "4px",
                          textDecoration: "none",
                          fontSize: "13px",
                          fontWeight: "500",
                        }}
                      >
                        Update Document
                      </Link>
                      <button
                        onClick={() => handleDeleteClick(contractDocument._id, `Document ${contractDocument._id}`, 'document')}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#ef4444",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          fontSize: "13px",
                          fontWeight: "500",
                          cursor: "pointer",
                        }}
                      >
                        Delete Document
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <p style={{ color: "#9ca3af", fontStyle: "italic", marginBottom: "15px", fontSize: "14px" }}>
                      No document available
                    </p>
                    <Link
                      href={`/hr/documents/create?contractId=${contract?._id || ''}&offerId=${offer._id}&type=contract`}
                      style={{
                        display: "inline-block",
                        padding: "8px 16px",
                        backgroundColor: "#8b5cf6",
                        color: "white",
                        borderRadius: "4px",
                        textDecoration: "none",
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                    >
                      Create Document
                    </Link>
                  </div>
                )}
              </div>

              {/* Right side - Contract box */}
              <div style={{
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "15px",
                backgroundColor: "#ffffff",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
              }}>
                <h3 style={{ 
                  margin: "0 0 15px 0", 
                  fontSize: "18px",
                  color: "#1f2937",
                  fontWeight: "600",
                  borderBottom: "2px solid #f59e0b",
                  paddingBottom: "8px"
                }}>
                  Contract
                </h3>
                {contract ? (
                  <div style={{
                    padding: "12px",
                    backgroundColor: "#fef3c7",
                    borderRadius: "6px",
                    border: "1px solid #fbbf24",
                  }}>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#78350f" }}>
                      <strong>Contract ID:</strong> {contract._id}
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#78350f" }}>
                      <strong>Acceptance Date:</strong> {contract.acceptanceDate ? new Date(contract.acceptanceDate).toLocaleDateString() : 'N/A'}
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#78350f" }}>
                      <strong>Document ID:</strong> {
                        contract.documentId 
                          ? (typeof contract.documentId === 'object' 
                              ? (contract.documentId._id || String(contract.documentId))
                              : contract.documentId)
                          : 'N/A'
                      }
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#78350f" }}>
                      <strong>Employee Signed:</strong> {contract.employeeSignedAt ? new Date(contract.employeeSignedAt).toLocaleDateString() : 'Not Signed'}
                    </p>
                    <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "#78350f" }}>
                      <strong>Employer Signed:</strong> {contract.employerSignedAt ? new Date(contract.employerSignedAt).toLocaleDateString() : 'Not Signed'}
                    </p>
                    
                    <Link
                      href={`/hr/contracts/${contract._id}/update`}
                      style={{
                        display: "inline-block",
                        marginTop: "8px",
                        padding: "6px 12px",
                        backgroundColor: "#f59e0b",
                        color: "white",
                        borderRadius: "4px",
                        textDecoration: "none",
                        fontSize: "13px",
                        fontWeight: "500",
                      }}
                    >
                      Update Contract
                    </Link>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <p style={{ color: "#9ca3af", fontStyle: "italic", marginBottom: "15px", fontSize: "14px" }}>
                      No contract linked
                    </p>
                    <Link
                      href={`/hr/contracts/create?offerId=${offer._id}`}
                      style={{
                        display: "inline-block",
                        padding: "8px 16px",
                        backgroundColor: "#10b981",
                        color: "white",
                        borderRadius: "4px",
                        textDecoration: "none",
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                    >
                      Create Contract
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </>

      {/* Action links */}
      <Link href="/hr/offers/create" className={styles.sidebarItem}>Create Offer</Link>
      <Link href="/hr/dashboard" className={styles.sidebarItem}>Back to Dashboard</Link>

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