"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import axiosInstance from "@/app/utils/axiosInstance";
import { jwtDecode } from "jwt-decode";

export default function NewHireDashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [terminationRequests, setTerminationRequests] = useState<any[]>([]);
  const [employeeInfo, setEmployeeInfo] = useState<any>(null);
  const [employeeId, setEmployeeId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Hardcoded token - replace with your actual token
  const HARDCODED_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyaWQiOiI2OTNkZDZkYTY0MzJkMmM3YThmMjAyZjUiLCJyb2xlcyI6WyJkZXBhcnRtZW50IGVtcGxveWVlIl0sImVtcGxveWVlTnVtYmVyIjoiRU1QLTE4OTMiLCJlbWFpbCI6IkVNUDE4OTNAZ21haWwuY29tIiwic3RhdHVzIjoiQUNUSVZFIiwiaWF0IjoxNzY1NjgxNDA0LCJleHAiOjE3NjU3Njc4MDR9.IM2ta_Adza2F4zhcZ_FbE094_-OQ9LiWW2JqhQBPClE";

  useEffect(() => {
    async function loadDashboard() {
      try {
        // Use hardcoded token instead of localStorage
        const decoded: any = jwtDecode(HARDCODED_TOKEN);
        const userId = decoded.userid;
        setEmployeeId(userId);

        if (!userId) {
          console.error("❌ No user ID in token!");
          return;
        }

        // Set token in axios instance
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${HARDCODED_TOKEN}`;

        // Get current user info
        const userResponse = await axiosInstance.get("/auth/me");
        setEmployeeInfo(userResponse.data);

        // Load employee onboarding data
        await Promise.all([
          loadTasks(userId),
          loadDocuments(userId),
          loadNotifications(userId),
          loadTerminationRequests(userId),
        ]);

      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const loadTasks = async (userId: string) => {
    try {
      const allTasks = await axiosInstance.get('/onboarding/tasks');
      
      // Filter tasks for this employee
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

  const loadTerminationRequests = async (userId: string) => {
    try {
      const response = await axiosInstance.get(`/offboarding/requests?employeeId=${userId}`);
      const requestData = Array.isArray(response.data) ? response.data : [];
      setTerminationRequests(requestData);
    } catch (err: any) {
      console.error('❌ Error loading termination requests:', err);
      setTerminationRequests([]);
    }
  };

  const handleTaskToggle = async (taskId: string, taskIndex: number, currentStatus: string) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    
    try {
      await axiosInstance.patch(`/onboarding/tasks/${taskId}`, {
        [`tasks.${taskIndex}.status`]: newStatus,
        [`tasks.${taskIndex}.completedAt`]: newStatus === 'COMPLETED' ? new Date().toISOString() : null,
      });
      
      alert(`Task marked as ${newStatus}!`);
      loadTasks(employeeId);
    } catch (err) {
      console.error("Error updating task:", err);
      alert("Failed to update task");
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p style={{ marginTop: '20px' }}>Loading onboarding...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>New Hire Onboarding</h1>
        {employeeInfo && (
          <div style={styles.userInfo}>
            <span style={styles.userEmail}>{employeeInfo.email}</span>
            <span style={styles.userStatus}>New Employee</span>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div style={styles.quickActions}>
        <Link href={`/new-hire/documents/create?employeeId=${employeeId}`} style={styles.actionBtn}>
          📤 Upload Document
        </Link>
      </div>

      {/* Notifications Section */}
      <section style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{...styles.sectionTitle, marginBottom: 0, paddingBottom: 0, border: 'none'}}>🔔 Notifications</h2>
          <button
            onClick={() => loadNotifications(employeeId)}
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

      {/* Termination Requests Section */}
      <section style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{...styles.sectionTitle, marginBottom: 0, paddingBottom: 0, border: 'none'}}>🚪 My Termination Requests</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => loadTerminationRequests(employeeId)}
              style={{...styles.submitBtn, backgroundColor: '#3b82f6', padding: '10px 20px'}}
            >
              🔄 Refresh
            </button>
            <Link href="/offboarding/termination/create" style={{...styles.actionBtn, textDecoration: 'none', display: 'inline-block'}}>
              ➕ Create Termination Request
            </Link>
          </div>
        </div>
        {terminationRequests.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No termination requests found</p>
            <Link href="/offboarding/termination/create" style={styles.browseLink}>
              Create Request →
            </Link>
          </div>
        ) : (
          <div style={styles.grid}>
            {terminationRequests.map((request) => (
              <div key={request._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.cardTitle}>Request #{request._id.slice(-8)}</span>
                  <span style={{...styles.badge, ...getTerminationStatusColor(request.status)}}>
                    {request.status}
                  </span>
                </div>
                <div style={styles.cardBody}>
                  <p><strong>Initiator:</strong> {request.initiator}</p>
                  <p><strong>Reason:</strong> {request.reason}</p>
                  {request.terminationDate && (
                    <p><strong>Termination Date:</strong> {new Date(request.terminationDate).toLocaleDateString()}</p>
                  )}
                  <p><strong>Created:</strong> {new Date(request.createdAt).toLocaleDateString()}</p>
                  {request.hrComments && (
                    <p><strong>HR Comments:</strong> {request.hrComments}</p>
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

      {/* Documents Section */}
      <section style={styles.section}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{...styles.sectionTitle, marginBottom: 0, paddingBottom: 0, border: 'none'}}>📁 My Documents</h2>
          <button
            onClick={() => loadDocuments(employeeId)}
            style={{...styles.submitBtn, backgroundColor: '#3b82f6', padding: '10px 20px'}}
          >
            🔄 Refresh
          </button>
        </div>
        {documents.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No documents uploaded yet</p>
            <Link href={`/new-hire/documents/create?employeeId=${employeeId}`} style={styles.browseLink}>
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

// Helper function for status colors
function getStatusColor(status: string) {
  const colors: Record<string, any> = {
    PENDING: { backgroundColor: '#6b7280', color: 'white' },
    COMPLETED: { backgroundColor: '#10b981', color: 'white' },
    ID: { backgroundColor: '#8b5cf6', color: 'white' },
    CERTIFICATE: { backgroundColor: '#ec4899', color: 'white' },
    CONTRACT: { backgroundColor: '#3b82f6', color: 'white' },
  };
  return colors[status] || { backgroundColor: '#6b7280', color: 'white' };
}

// Helper function for termination status colors
function getTerminationStatusColor(status: string) {
  const colors: Record<string, any> = {
    PENDING: { backgroundColor: '#f59e0b', color: 'white' },
    UNDER_REVIEW: { backgroundColor: '#3b82f6', color: 'white' },
    APPROVED: { backgroundColor: '#10b981', color: 'white' },
    REJECTED: { backgroundColor: '#ef4444', color: 'white' },
    COMPLETED: { backgroundColor: '#6366f1', color: 'white' },
  };
  return colors[status] || { backgroundColor: '#6b7280', color: 'white' };
}

// Styles (same as candidate page)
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
    backgroundColor: '#10b981',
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