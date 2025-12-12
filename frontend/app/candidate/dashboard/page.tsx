"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import { jwtDecode } from "jwt-decode";

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [candidateInfo, setCandidateInfo] = useState<any>(null);
  const [candidateId, setCandidateId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Offer response states
  const [offerResponses, setOfferResponses] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadDashboard() {
      try {
        const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTM5YzhiYzkyMTk1OGE1NTYwNWJhZDQiLCJyb2xlcyI6WyJKb2IgQ2FuZGlkYXRlIl0sImNhbmRpZGF0ZU51bWJlciI6IkNBTi0yMDI1MTIxMC0wMDEiLCJlbWFpbCI6ImNhbmRpZGF0ZTk5OUBleGFtcGxlLmNvbSIsInN0YXR1cyI6IkFQUExJRUQiLCJpYXQiOjE3MzM4NjgwNzIsImV4cCI6MTczMzk1NDQ3Mn0.6VYwGHGaK0gWDqKCrZEQeNjhvGXnv9Xj8jqZV7xN1234";

        const decoded: any = jwtDecode(token);
        const userId = decoded.userid;
        setCandidateId(userId);

        if (!userId) {
          console.error("❌ No user ID in token!");
          return;
        }

        // Get current user info
        const userResponse = await axiosInstance.get("/auth/me");
        setCandidateInfo(userResponse.data);

        // Load applications, offers, tasks, documents
        await Promise.all([
          loadApplications(userId),
          loadOffers(userId),
          loadTasks(userId),
          loadDocuments(userId),
        ]);

      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Separate useEffect to load contracts AFTER offers are loaded
  useEffect(() => {
    if (offers.length > 0 && candidateId) {
      loadContracts(candidateId);
    }
  }, [offers, candidateId]);

  const loadApplications = async (userId: string) => {
    try {
      const response = await axiosInstance.get(`/recruitment/applications/candidate/${userId}`);
      setApplications(response.data);
    } catch (err) {
      console.error("Error loading applications:", err);
    }
  };

  const loadOffers = async (userId: string) => {
    try {
      const response = await axiosInstance.get(`/recruitment/offers/candidate/${userId}`);
      setOffers(response.data);
    } catch (err) {
      console.error("Error loading offers:", err);
    }
  };

  const loadContracts = async (userId: string) => {
    try {
      // For each offer, get its contract using the by-offer endpoint
      const contractPromises = offers.map(async (offer) => {
        try {
          const contractResponse = await axiosInstance.get(`/onboarding/contracts/by-offer/${offer._id}`);
          return contractResponse.data;
        } catch (err: any) {
          // 404 is expected for offers without contracts
          return null;
        }
      });

      const contractResults = await Promise.all(contractPromises);
      const validContracts = contractResults.filter(c => c !== null);
      setContracts(validContracts);
    } catch (err) {
      console.error("Error loading contracts:", err);
    }
  };

  const loadTasks = async (userId: string) => {
    try {
      const allTasks = await axiosInstance.get('/onboarding/tasks');
      
      // Filter tasks for this candidate (using employeeId field)
      const myTasks = allTasks.data.filter((t: any) => {
        return t.employeeId === userId || t.employeeId?._id === userId;
      });
      
      setTasks(myTasks);
    } catch (err) {
      console.error("Error loading tasks:", err);
    }
  };

    const loadDocuments = async (userId: string) => {
    try {
      console.log('=== 📄 LOADING DOCUMENTS ===');
      console.log('User ID:', userId);
      
      const response = await axiosInstance.get(`/onboarding/documents/${userId}`);
      
      console.log('✅ Documents loaded:', response.data.length);
      setDocuments(response.data);
    } catch (err: any) {
      console.error('❌ Error loading documents:', err);
      setDocuments([]);
    }
  };



  // Handle offer response
  const handleOfferResponse = async (offerId: string) => {
    const response = offerResponses[offerId];
    if (!response) {
      alert("Please select Accept or Reject");
      return;
    }

    try {
      await axiosInstance.patch(`/recruitment/offers/${offerId}`, {
        applicantResponse: response,
        candidateSignedAt: new Date().toISOString(),
      });
      
      alert(`Offer ${response} successfully!`);
      loadOffers(candidateId);
    } catch (err) {
      console.error("Error updating offer:", err);
      alert("Failed to update offer response");
    }
  };

  // Handle task completion
  const handleTaskToggle = async (taskId: string, taskIndex: number, currentStatus: string) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    
    try {
      await axiosInstance.patch(`/onboarding/tasks/${taskId}`, {
        [`tasks.${taskIndex}.status`]: newStatus,
        [`tasks.${taskIndex}.completedAt`]: newStatus === 'COMPLETED' ? new Date().toISOString() : null,
      });
      
      alert(`Task marked as ${newStatus}!`);
      loadTasks(candidateId);
    } catch (err) {
      console.error("Error updating task:", err);
      alert("Failed to update task");
    }
  };

  // Handle contract signing
  const handleContractSign = async (contractId: string, signatureUrl: string) => {
    if (!signatureUrl?.trim()) {
      alert("Please enter your signature URL");
      return;
    }

    try {
      await axiosInstance.patch(`/onboarding/contracts/${contractId}`, {
        employeeSignatureUrl: signatureUrl,
        employeeSignedAt: new Date().toISOString(),
      });
      
      alert("Contract signed successfully!");
      loadContracts(candidateId);
    } catch (err) {
      console.error("Error signing contract:", err);
      alert("Failed to sign contract");
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p style={{ marginTop: '20px' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Candidate Portal</h1>
        {candidateInfo && (
          <div style={styles.userInfo}>
            <span style={styles.userEmail}>{candidateInfo.email}</span>
            <span style={styles.userStatus}>{candidateInfo.status}</span>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div style={styles.quickActions}>
        <Link href="/careers" style={styles.actionBtn}>
          🔍 Browse Jobs
        </Link>
        <Link href={`/candidate/documents/create?candidateId=${candidateId}`} style={styles.actionBtn}>
          📤 Upload Document
        </Link>
      </div>

      {/* Applications Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>📋 My Applications</h2>
        {applications.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No applications yet</p>
            <Link href="/careers" style={styles.browseLink}>Browse Jobs →</Link>
          </div>
        ) : (
          <div style={styles.grid}>
            {applications.map((app) => (
              <div key={app._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardId}>#{app._id.slice(-6)}</span>
                  <span style={{...styles.badge, ...getStatusColor(app.status)}}>
                    {app.status}
                  </span>
                </div>
                <div style={styles.cardBody}>
                  <p><strong>Position:</strong> {app.requisitionId?.templateId?.title || 'N/A'}</p>
                  <p><strong>Stage:</strong> {app.currentStage}</p>
                  <p><strong>Applied:</strong> {new Date(app.appliedDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Offers Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>💼 Job Offers</h2>
        {offers.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No offers yet</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {offers.map((offer) => (
              <div key={offer._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>{offer.role}</span>
                  <span style={{...styles.badge, ...getStatusColor(offer.finalStatus)}}>
                    {offer.finalStatus}
                  </span>
                </div>
                <div style={styles.cardBody}>
                  <p><strong>Salary:</strong> ${offer.grossSalary?.toLocaleString()}</p>
                  {offer.signingBonus && (
                    <p><strong>Signing Bonus:</strong> ${offer.signingBonus.toLocaleString()}</p>
                  )}
                  <p><strong>Deadline:</strong> {new Date(offer.deadline).toLocaleDateString()}</p>
                  <p><strong>Your Response:</strong> {offer.applicantResponse || 'Pending'}</p>
                  
                  {!offer.candidateSignedAt && (
                    <div style={styles.offerActions}>
                      <select
                        value={offerResponses[offer._id] || ''}
                        onChange={(e) => setOfferResponses({...offerResponses, [offer._id]: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select Response</option>
                        <option value="ACCEPTED">Accept</option>
                        <option value="REJECTED">Reject</option>
                      </select>
                      <button
                        onClick={() => handleOfferResponse(offer._id)}
                        style={styles.submitBtn}
                      >
                        Submit Response
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Onboarding Tasks Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>✅ Onboarding Tasks</h2>
        {tasks.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No tasks assigned yet</p>
          </div>
        ) : (
          <div style={styles.taskList}>
            {tasks.map((taskGroup) => (
              <div key={taskGroup._id} style={styles.card}>
                <h3 style={styles.taskGroupTitle}>Task Group</h3>
                {taskGroup.tasks.map((task: any, index: number) => (
                  <div key={index} style={styles.taskItem}>
                    <div style={styles.taskInfo}>
                      <input
                        type="checkbox"
                        checked={task.status === 'COMPLETED'}
                        onChange={() => handleTaskToggle(taskGroup._id, index, task.status)}
                        style={styles.checkbox}
                      />
                      <div>
                        <p style={styles.taskName}>{task.name}</p>
                        <p style={styles.taskDept}>{task.department}</p>
                        {task.deadline && (
                          <p style={styles.taskDeadline}>
                            Due: {new Date(task.deadline).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <span style={{...styles.badge, ...getStatusColor(task.status)}}>
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contracts Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>📜 My Contracts</h2>
        {contracts.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No contracts yet</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {contracts.map((contract) => (
              <ContractCard
                key={contract._id}
                contract={contract}
                onSign={(signatureUrl) => handleContractSign(contract._id, signatureUrl)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Documents Section */}
      <section style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{...styles.sectionTitle, marginBottom: 0, paddingBottom: 0, border: 'none'}}>📁 My Documents</h2>
          <button
            onClick={() => loadDocuments(candidateId)}
            style={{...styles.submitBtn, backgroundColor: '#3b82f6', padding: '10px 20px'}}
          >
            🔄 Refresh
          </button>
        </div>
        {documents.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No documents uploaded yet</p>
            <Link href={`/candidate/documents/create?candidateId=${candidateId}`} style={styles.browseLink}>
              Upload Document →
            </Link>
          </div>
        ) : (
          <div style={styles.grid}>
            {documents.map((doc) => (
              <div key={doc._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>{doc.documentName}</span>
                  <span style={{...styles.badge, ...getStatusColor(doc.type?.toUpperCase() || 'DOCUMENT')}}>
                    {doc.type}
                  </span>
                </div>
                <div style={styles.cardBody}>
                  <p><strong>File:</strong> {doc.filePath}</p>
                  <p><strong>Uploaded:</strong> {new Date(doc.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// Separate component for contract card to properly manage local state
function ContractCard({ contract, onSign }: { contract: any; onSign: (url: string) => void }) {
  const [signatureUrl, setSignatureUrl] = useState('');

  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <span style={styles.cardTitle}>Contract</span>
        <span style={{...styles.badge, backgroundColor: contract.employeeSignedAt ? '#10b981' : '#f59e0b'}}>
          {contract.employeeSignedAt ? 'Signed' : 'Pending'}
        </span>
      </div>
      <div style={styles.cardBody}>
        <p><strong>Role:</strong> {contract.role}</p>
        <p><strong>Salary:</strong> ${contract.grossSalary?.toLocaleString()}</p>
        <p><strong>Acceptance Date:</strong> {new Date(contract.acceptanceDate).toLocaleDateString()}</p>
        
        {contract.employeeSignedAt ? (
          <p style={{color: '#10b981', marginTop: '10px'}}>
            ✓ Signed on {new Date(contract.employeeSignedAt).toLocaleDateString()}
          </p>
        ) : (
          <div style={styles.signatureBox}>
            <input
              type="text"
              placeholder="Enter signature URL"
              value={signatureUrl}
              onChange={(e) => setSignatureUrl(e.target.value)}
              style={styles.input}
            />
            <button
              onClick={() => onSign(signatureUrl)}
              style={styles.submitBtn}
            >
              Sign Contract
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper function for status colors
function getStatusColor(status: string) {
  const colors: Record<string, any> = {
    SUBMITTED: { backgroundColor: '#3b82f6', color: 'white' },
    IN_PROCESS: { backgroundColor: '#f59e0b', color: 'white' },
    OFFER: { backgroundColor: '#10b981', color: 'white' },
    HIRED: { backgroundColor: '#059669', color: 'white' },
    REJECTED: { backgroundColor: '#ef4444', color: 'white' },
    PENDING: { backgroundColor: '#6b7280', color: 'white' },
    COMPLETED: { backgroundColor: '#10b981', color: 'white' },
    APPROVED: { backgroundColor: '#10b981', color: 'white' },
    ID: { backgroundColor: '#8b5cf6', color: 'white' },
    CERTIFICATE: { backgroundColor: '#ec4899', color: 'white' },
  };
  return colors[status] || { backgroundColor: '#6b7280', color: 'white' };
}

// Dark theme styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    padding: '20px',
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#f1f5f9',
    margin: 0,
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '5px',
  },
  userEmail: {
    fontSize: '14px',
    color: '#94a3b8',
  },
  userStatus: {
    fontSize: '12px',
    padding: '4px 12px',
    backgroundColor: '#3b82f6',
    color: 'white',
    borderRadius: '12px',
  },
  quickActions: {
    display: 'flex',
    gap: '15px',
    marginBottom: '30px',
  },
  actionBtn: {
    padding: '12px 24px',
    backgroundColor: '#3b82f6',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: '500',
    transition: 'all 0.2s',
    cursor: 'pointer',
  },
  section: {
    marginBottom: '40px',
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '2px solid #334155',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
    border: '1px solid #334155',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    paddingBottom: '10px',
    borderBottom: '1px solid #334155',
  },
  cardId: {
    fontSize: '14px',
    color: '#94a3b8',
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#f1f5f9',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    color: '#cbd5e1',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    color: '#94a3b8',
  },
  browseLink: {
    color: '#3b82f6',
    textDecoration: 'none',
    fontWeight: '500',
    marginTop: '10px',
    display: 'inline-block',
  },
  offerActions: {
    marginTop: '15px',
    display: 'flex',
    gap: '10px',
  },
  select: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: '#334155',
    color: '#e2e8f0',
    border: '1px solid #475569',
    borderRadius: '6px',
    fontSize: '14px',
  },
  submitBtn: {
    padding: '8px 20px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  taskGroupTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginBottom: '15px',
  },
  taskItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: '1px solid #334155',
  },
  taskInfo: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
    marginTop: '2px',
  },
  taskName: {
    fontSize: '16px',
    fontWeight: '500',
    color: '#f1f5f9',
    margin: 0,
  },
  taskDept: {
    fontSize: '14px',
    color: '#94a3b8',
    margin: '4px 0',
  },
  taskDeadline: {
    fontSize: '12px',
    color: '#f59e0b',
    margin: 0,
  },
  signatureBox: {
    marginTop: '15px',
    display: 'flex',
    gap: '10px',
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: '#334155',
    color: '#e2e8f0',
    border: '1px solid #475569',
    borderRadius: '6px',
    fontSize: '14px',
  },
  loading: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#0f172a',
    color: '#e2e8f0',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #334155',
    borderTop: '4px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};