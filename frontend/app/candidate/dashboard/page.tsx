"use client";
//2nd file
import Link from "next/link";
import { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import { jwtDecode } from "jwt-decode";

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]); // ADDED
  const [documents, setDocuments] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [candidateInfo, setCandidateInfo] = useState<any>(null);
  const [candidateId, setCandidateId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Offer response states
  const [offerResponses, setOfferResponses] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadDashboard() {
      try {
        const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTNkYzE4NDEwNjY2ZWU2NjY2YWFlNjQiLCJ1c2VyVHlwZSI6ImNhbmRpZGF0ZSIsInJvbGVzIjpbImNhbmRpZGF0ZSJdLCJjYW5kaWRhdGVOdW1iZXIiOiJDQU4tMjAyNTEyMTMtMDAxIiwiZW1haWwiOiJjYW5kaWRhdGUxMDAwQGV4YW1wbGUuY29tIiwic3RhdHVzIjoiQVBQTElFRCIsImlhdCI6MTc2NTY1NjY3NSwiZXhwIjoxNzY1NzQzMDc1fQ.pV8OPd3t1SL4Pgib_HbXd1jscuYWaG3KgjF-4FCDtUU";

        const decoded: any = jwtDecode(token);
        const userId = decoded.userId;
        setCandidateId(userId);

        if (!userId) {
          console.error("❌ No user ID in token!");
          return;
        }

        // Get current user info
        const userResponse = await axiosInstance.get("/auth/me");
        setCandidateInfo(userResponse.data);

        // Load all candidate data
        await Promise.all([
          loadApplications(userId),
          loadOffers(userId),
          loadTasks(userId), // ADDED
          loadDocuments(userId),
          loadNotifications(userId),
        ]);

      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Load contracts after offers
  useEffect(() => {
    if (offers.length > 0 && candidateId) {
      loadContracts(candidateId);
    }
  }, [offers, candidateId]);

  // Load interviews after applications
  useEffect(() => {
    if (applications.length > 0 && candidateId) {
      loadInterviews();
    }
  }, [applications, candidateId]);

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
      const contractPromises = offers.map(async (offer) => {
        try {
          const contractResponse = await axiosInstance.get(`/onboarding/contracts/by-offer/${offer._id}`);
          return contractResponse.data;
        } catch (err: any) {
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

  const loadInterviews = async () => {
    try {
      const interviewPromises = applications.map(async (application) => {
        try {
          const interviewResponse = await axiosInstance.get(`/recruitment/interviews/${application._id}`);
          return interviewResponse.data;
        } catch (err: any) {
          return null;
        }
      });

      const interviewResults = await Promise.all(interviewPromises);
      const validInterviews = interviewResults.filter(i => i !== null);
      setInterviews(validInterviews);
    } catch (err) {
      console.error("Error loading interviews:", err);
    }
  };

  // ADDED: Load tasks function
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
      const response = await axiosInstance.get(`/onboarding/documents/${userId}`);
      setDocuments(response.data);
    } catch (err: any) {
      console.error('❌ Error loading documents:', err);
      setDocuments([]);
    }
  };

  const loadNotifications = async (userId: string) => {
    try {
      const response = await axiosInstance.get(`/time-management/notification-log/employee/${userId}`);
      const notifData = Array.isArray(response.data) 
        ? response.data 
        : response.data?.data || [];
      setNotifications(notifData);
    } catch (err: any) {
      console.error('❌ Error loading notifications:', err);
      setNotifications([]);
    }
  };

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

  // ADDED: Handle task completion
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

      {/* Notifications Section */}
      <section style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{...styles.sectionTitle, marginBottom: 0, paddingBottom: 0, border: 'none'}}>🔔 Notifications</h2>
          <button
            onClick={() => loadNotifications(candidateId)}
            style={{...styles.submitBtn, backgroundColor: '#3b82f6', padding: '10px 20px'}}
          >
            🔄 Refresh
          </button>
        </div>
        {notifications.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No notifications</p>
          </div>
        ) : (
          <div style={styles.notificationList}>
            {notifications.map((notif) => (
              <div 
                key={notif._id} 
                style={{
                  ...styles.notificationCard,
                  backgroundColor: notif.readStatus ? '#1e293b' : '#1e3a5f',
                  borderLeft: notif.readStatus ? '4px solid #334155' : '4px solid #3b82f6'
                }}
              >
                <div style={styles.notificationHeader}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={styles.notificationType}>{notif.type}</span>
                    {!notif.readStatus && (
                      <span style={{
                        fontSize: '10px',
                        fontWeight: '600',
                        padding: '2px 8px',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        borderRadius: '10px'
                      }}>
                        NEW
                      </span>
                    )}
                  </div>
                  <span style={styles.notificationDate}>
                    {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <div style={styles.notificationBody}>
                  <p style={styles.notificationMessage}>
                    {notif.message || 'No message'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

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
                  <p><strong>Position:</strong> {app.requisitionId?.templateId?.title || app.requisitionId?._id || 'N/A'}</p>
                  <p><strong>Stage:</strong> {app.currentStage}</p>
                  <p><strong>Applied:</strong> {new Date(app.appliedDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interviews Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>🎤 My Interviews</h2>
        {interviews.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No interviews scheduled yet</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {interviews.map((interview) => (
              <div key={interview._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Interview</span>
                  <span style={{...styles.badge, ...getStatusColor(interview.status?.toString().toUpperCase() || 'SCHEDULED')}}>
                    {interview.status || 'SCHEDULED'}
                  </span>
                </div>
                <div style={styles.cardBody}>
                  <p><strong>Stage:</strong> {interview.stage || 'N/A'}</p>
                  <p><strong>Method:</strong> {interview.method || 'N/A'}</p>
                  <p><strong>Date:</strong> {interview.scheduledDate ? new Date(interview.scheduledDate).toLocaleDateString() : 'Not scheduled'}</p>
                  <p><strong>Time:</strong> {interview.scheduledDate ? new Date(interview.scheduledDate).toLocaleTimeString() : 'N/A'}</p>
                  {interview.videoLink && (
                    <p>
                      <strong>Meeting Link:</strong>{' '}
                      <a 
                        href={interview.videoLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ color: '#3b82f6', textDecoration: 'underline' }}
                      >
                        Join Meeting
                      </a>
                    </p>
                  )}
                  {interview.panel && Array.isArray(interview.panel) && interview.panel.length > 0 && (
                    <p><strong>Interviewers:</strong> {interview.panel.length} panel member(s)</p>
                  )}
                  {interview.candidateFeedback && (
                    <p><strong>Your Feedback:</strong> {interview.candidateFeedback}</p>
                  )}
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
                  <span style={{...styles.badge, ...getStatusColor(offer.finalStatus?.toUpperCase() || 'PENDING')}}>
                    {offer.finalStatus}
                  </span>
                </div>
                <div style={styles.cardBody}>
                  <p><strong>Content:</strong> {offer.content}</p>
                  <p><strong>Gross Salary:</strong> ${offer.grossSalary?.toLocaleString()}</p>
                  {offer.signingBonus && (
                    <p><strong>Signing Bonus:</strong> ${offer.signingBonus.toLocaleString()}</p>
                  )}
                  {offer.benefits && Array.isArray(offer.benefits) && offer.benefits.length > 0 && (
                    <p><strong>Benefits:</strong> {offer.benefits.join(', ')}</p>
                  )}
                  <p><strong>Deadline:</strong> {new Date(offer.deadline).toLocaleDateString()}</p>
                  <p><strong>Your Response:</strong> {offer.applicantResponse || 'Pending'}</p>
                  {offer.candidateSignedAt && (
                    <p style={{color: '#10b981', fontSize: '14px'}}>
                      ✓ Signed on {new Date(offer.candidateSignedAt).toLocaleDateString()}
                    </p>
                  )}
                  
                  {!offer.candidateSignedAt && offer.applicantResponse !== 'REJECTED' && (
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

      {/* ADDED: Onboarding Tasks Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}> Preboarding Tasks</h2>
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

// Contract Card Component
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
    pending: { backgroundColor: '#6b7280', color: 'white' },
    COMPLETED: { backgroundColor: '#10b981', color: 'white' },
    APPROVED: { backgroundColor: '#10b981', color: 'white' },
    SCHEDULED: { backgroundColor: '#3b82f6', color: 'white' },
    scheduled: { backgroundColor: '#3b82f6', color: 'white' },
    CONFIRMED: { backgroundColor: '#10b981', color: 'white' },
    confirmed: { backgroundColor: '#10b981', color: 'white' },
    CANCELLED: { backgroundColor: '#ef4444', color: 'white' },
    cancelled: { backgroundColor: '#ef4444', color: 'white' },
    completed: { backgroundColor: '#10b981', color: 'white' },
    ID: { backgroundColor: '#8b5cf6', color: 'white' },
    CERTIFICATE: { backgroundColor: '#ec4899', color: 'white' },
  };
  return colors[status] || { backgroundColor: '#6b7280', color: 'white' };
}

// Styles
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
  // ADDED: Task-related styles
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
  notificationList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  notificationCard: {
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid #334155',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
  },
  notificationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #334155',
  },
  notificationType: {
    fontSize: '12px',
    fontWeight: '600',
    padding: '4px 12px',
    backgroundColor: '#3b82f6',
    color: 'white',
    borderRadius: '12px',
    textTransform: 'uppercase',
  },
  notificationDate: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  notificationBody: {
    color: '#cbd5e1',
  },
  notificationMessage: {
    fontSize: '15px',
    margin: '0 0 8px 0',
    lineHeight: '1.5',
    color: '#f1f5f9',
  },
};