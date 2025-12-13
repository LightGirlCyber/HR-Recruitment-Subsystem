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
  changedBy?: {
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  async function fetchHistory() {
    if (!id) {
      setError("No application ID provided");
      setLoading(false);
      return;
    }

    console.log('Fetching history for application ID:', id); // Add this

    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get(`/recruitment/applications/${id}/history`);
      console.log('History response:', response.data); // Add this
      setHistory(response.data);
    } catch (err: any) {
      console.error("Error fetching application history:", err);
      console.error("Error response:", err.response); // Add this
      setError(err.response?.data?.message || "Failed to load application history");
    } finally {
      setLoading(false);
    }
  }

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
      <div style={{ 
        padding: '40px', 
        textAlign: 'center',
        backgroundColor: '#0f172a',
        minHeight: '100vh',
        color: '#94a3b8'
      }}>
        <div style={{ fontSize: '18px' }}>Loading history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        padding: '40px',
        backgroundColor: '#0f172a',
        minHeight: '100vh'
      }}>
        <div style={{
          backgroundColor: '#7f1d1d',
          border: '1px solid #991b1b',
          borderRadius: '8px',
          padding: '16px',
          color: '#fca5a5'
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
            cursor: 'pointer',
            fontSize: '14px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
        >
          Back to Applications
        </button>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '40px', 
      backgroundColor: '#0f172a', 
      minHeight: '100vh' 
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          marginBottom: '32px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px' 
        }}>
          <button
            onClick={() => router.back()}
            style={{
              padding: '8px 16px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              color: '#cbd5e1',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#334155';
              e.currentTarget.style.borderColor = '#475569';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#1e293b';
              e.currentTarget.style.borderColor = '#334155';
            }}
          >
            ← Back
          </button>
          <h1 style={{ 
            fontSize: '32px', 
            margin: 0, 
            color: '#f1f5f9',
            fontWeight: '700'
          }}>
            Application History
          </h1>
        </div>

        {/* Application ID Badge */}
        <div style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '8px',
          padding: '12px 16px',
          marginBottom: '24px',
          display: 'inline-block'
        }}>
          <span style={{ color: '#94a3b8', fontSize: '14px' }}>Application ID: </span>
          <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>{id}</span>
        </div>

        {/* Content */}
        {history.length === 0 ? (
          <div style={{
            backgroundColor: '#1e293b',
            borderRadius: '12px',
            padding: '60px 40px',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
            border: '1px solid #334155'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📋</div>
            <div style={{ 
              fontSize: '20px', 
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              No history records found
            </div>
            <div style={{ 
              fontSize: '14px', 
              color: '#64748b',
              marginTop: '8px'
            }}>
              This application doesn't have any status or stage changes yet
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
              width: '3px',
              background: 'linear-gradient(180deg, #334155 0%, #1e293b 100%)'
            }} />

            {/* History entries */}
            {history.map((entry, index) => (
              <div
                key={entry._id}
                style={{
                  position: 'relative',
                  marginBottom: index === history.length - 1 ? 0 : '24px',
                  backgroundColor: '#1e293b',
                  borderRadius: '12px',
                  padding: '24px',
                  paddingLeft: '80px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
                  border: '1px solid #334155',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#273548';
                  e.currentTarget.style.borderColor = '#475569';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e293b';
                  e.currentTarget.style.borderColor = '#334155';
                }}
              >
                {/* Timeline dot */}
                <div style={{
                  position: 'absolute',
                  left: '24px',
                  top: '32px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  border: '4px solid #0f172a',
                  boxShadow: '0 0 0 3px #3b82f6',
                  zIndex: 1
                }} />

                {/* Timestamp */}
                <div style={{
                  fontSize: '13px',
                  color: '#94a3b8',
                  marginBottom: '16px',
                  fontWeight: '600',
                  letterSpacing: '0.5px'
                }}>
                  {formatDate(entry.createdAt)}
                </div>

                {/* Changes */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {entry.oldStatus && entry.newStatus && (
                    <div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#64748b', 
                        marginBottom: '8px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        fontWeight: '600'
                      }}>
                        Status Changed
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          backgroundColor: `${getStatusColor(entry.oldStatus)}20`,
                          color: getStatusColor(entry.oldStatus),
                          border: `1px solid ${getStatusColor(entry.oldStatus)}40`
                        }}>
                          {entry.oldStatus}
                        </span>
                        <span style={{ 
                          color: '#475569', 
                          fontSize: '20px',
                          fontWeight: 'bold'
                        }}>
                          →
                        </span>
                        <span style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          backgroundColor: `${getStatusColor(entry.newStatus)}20`,
                          color: getStatusColor(entry.newStatus),
                          border: `1px solid ${getStatusColor(entry.newStatus)}40`
                        }}>
                          {entry.newStatus}
                        </span>
                      </div>
                    </div>
                  )}

                  {entry.oldStage && entry.newStage && (
                    <div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: '#64748b', 
                        marginBottom: '8px',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        fontWeight: '600'
                      }}>
                        Stage Changed
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <span style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          backgroundColor: `${getStageColor(entry.oldStage)}20`,
                          color: getStageColor(entry.oldStage),
                          border: `1px solid ${getStageColor(entry.oldStage)}40`
                        }}>
                          {entry.oldStage}
                        </span>
                        <span style={{ 
                          color: '#475569', 
                          fontSize: '20px',
                          fontWeight: 'bold'
                        }}>
                          →
                        </span>
                        <span style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          backgroundColor: `${getStageColor(entry.newStage)}20`,
                          color: getStageColor(entry.newStage),
                          border: `1px solid ${getStageColor(entry.newStage)}40`
                        }}>
                          {entry.newStage}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Changed by */}
                <div style={{
                  marginTop: '20px',
                  paddingTop: '16px',
                  borderTop: '1px solid #334155',
                  fontSize: '14px',
                  color: '#64748b'
                }}>
                  <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Changed by:{' '}
                  </span>
                  <span style={{ 
                    color: '#e2e8f0', 
                    fontWeight: '600',
                    fontSize: '14px'
                  }}>
                    {entry.changedBy?.name || entry.changedBy?.email || 'Unknown User'}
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