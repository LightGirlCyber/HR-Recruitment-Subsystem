"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";

interface HistoryEntry {
  _id: string;
  applicationId: string;
  oldStage?: string;
  newStage?: string;
  oldStatus?: string;
  newStatus?: string;
  changedBy: {
    _id: string;
    name?: string;
    email?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function ApplicationHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {

        const applicationResponse = await axiosInstance.get(`/recruitment/applications/${id}`);
        const applicationId = applicationResponse.data._id;
        const response = await axiosInstance.get(
          `/recruitment/applications/${applicationId}/history`
        );
        setHistory(response.data);
      } catch (error: any) {
        console.error("Error fetching history:", error);
        setError(error.response?.data?.message || "Failed to load application history");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [id]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status?: string) => {
    if (!status) return '#64748b';
    
    const colors: Record<string, string> = {
      applied: '#3b82f6',
      screening: '#8b5cf6',
      interviewing: '#f59e0b',
      offered: '#10b981',
      rejected: '#ef4444',
      withdrawn: '#6b7280',
      hired: '#059669'
    };
    return colors[status.toLowerCase()] || '#64748b';
  };

  const getStageColor = (stage?: string) => {
    if (!stage) return '#64748b';
    
    const colors: Record<string, string> = {
      application: '#3b82f6',
      screening: '#8b5cf6',
      interview: '#f59e0b',
      offer: '#10b981',
      hired: '#059669',
      rejected: '#ef4444'
    };
    return colors[stage.toLowerCase()] || '#64748b';
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#64748b' }}>Loading history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px' }}>
        <div style={{
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '16px',
          color: '#991b1b'
        }}>
          <strong>Error:</strong> {error}
        </div>
        <button
          onClick={() => router.push('/hr/applications')}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Back to Applications
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', backgroundColor: '#f5f7fa', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => router.back()}
            style={{
              padding: '8px 16px',
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              color: '#475569'
            }}
          >
            ← Back
          </button>
          <h1 style={{ fontSize: '32px', margin: 0, color: '#1e293b' }}>
            Application History
          </h1>
        </div>

        {history.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '40px',
            textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <div style={{ fontSize: '18px', color: '#64748b' }}>
              No history records found for this application
            </div>
          </div>
        ) : (
          <div style={{ position: 'relative' }}>
            {/* Timeline line */}
            <div style={{
              position: 'absolute',
              left: '31px',
              top: '20px',
              bottom: '20px',
              width: '2px',
              backgroundColor: '#e2e8f0'
            }} />

            {/* History entries */}
            {history.map((entry, index) => (
              <div
                key={entry._id}
                style={{
                  position: 'relative',
                  marginBottom: index === history.length - 1 ? 0 : '24px',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '24px',
                  paddingLeft: '80px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  border: '1px solid #e2e8f0'
                }}
              >
                {/* Timeline dot */}
                <div style={{
                  position: 'absolute',
                  left: '24px',
                  top: '32px',
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  border: '3px solid white',
                  boxShadow: '0 0 0 2px #3b82f6'
                }} />

                {/* Timestamp */}
                <div style={{
                  fontSize: '13px',
                  color: '#64748b',
                  marginBottom: '12px',
                  fontWeight: 500
                }}>
                  {formatDate(entry.createdAt)}
                </div>

                {/* Changes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {entry.oldStatus && entry.newStatus && (
                    <div>
                      <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '6px' }}>
                        Status Changed
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 500,
                          backgroundColor: `${getStatusColor(entry.oldStatus)}20`,
                          color: getStatusColor(entry.oldStatus)
                        }}>
                          {entry.oldStatus}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '18px' }}>→</span>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 500,
                          backgroundColor: `${getStatusColor(entry.newStatus)}20`,
                          color: getStatusColor(entry.newStatus)
                        }}>
                          {entry.newStatus}
                        </span>
                      </div>
                    </div>
                  )}

                  {entry.oldStage && entry.newStage && (
                    <div>
                      <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '6px' }}>
                        Stage Changed
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 500,
                          backgroundColor: `${getStageColor(entry.oldStage)}20`,
                          color: getStageColor(entry.oldStage)
                        }}>
                          {entry.oldStage}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '18px' }}>→</span>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: 500,
                          backgroundColor: `${getStageColor(entry.newStage)}20`,
                          color: getStageColor(entry.newStage)
                        }}>
                          {entry.newStage}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Changed by */}
                <div style={{
                  marginTop: '16px',
                  paddingTop: '16px',
                  borderTop: '1px solid #f1f5f9',
                  fontSize: '14px',
                  color: '#64748b'
                }}>
                  Changed by:{' '}
                  <span style={{ color: '#1e293b', fontWeight: 500 }}>
                    {entry.changedBy.name || entry.changedBy.email || 'Unknown User'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}