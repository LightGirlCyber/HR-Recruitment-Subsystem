// app/offboarding/checklists/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";

type ChecklistItem = {
  department: string;
  status?: "pending" | "approved" | "rejected";
  comments?: string;
  updatedBy?: string;
  updatedAt?: string;
};

type EquipmentItem = {
  equipmentId?: string;
  name: string;
  returned?: boolean;
  condition?: string;
};

type ClearanceChecklist = {
  _id: string;
  terminationId: string;
  items?: ChecklistItem[];
  equipmentList?: EquipmentItem[];
  cardReturned?: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function ChecklistsPage() {
  const router = useRouter();
  const [checklists, setChecklists] = useState<ClearanceChecklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadChecklists();
  }, []);

  const loadChecklists = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/offboarding/checklists");
      setChecklists(response.data || []);
    } catch (err: any) {
      console.error("Failed to load checklists:", err);
      setError(err.response?.data?.message || "Failed to load checklists");
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "approved":
        return "#10b981";
      case "rejected":
        return "#ef4444";
      case "pending":
      default:
        return "#f59e0b";
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "approved":
        return "✅";
      case "rejected":
        return "❌";
      case "pending":
      default:
        return "⏳";
    }
  };

  const getOverallStatus = (checklist: ClearanceChecklist) => {
    if (!checklist.items || checklist.items.length === 0) return "pending";
    
    const allApproved = checklist.items.every(item => item.status === "approved");
    const anyRejected = checklist.items.some(item => item.status === "rejected");
    
    if (allApproved && checklist.cardReturned) return "approved";
    if (anyRejected) return "rejected";
    return "pending";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        padding: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#e2e8f0',
        fontSize: '1.25rem'
      }}>
        ⏳ Loading checklists...
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '700',
            background: 'linear-gradient(90deg, #60a5fa, #a78bfa, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            📋 Clearance Checklists
          </h1>

          <button
            onClick={() => router.push("/offboarding/checklists/create")}
            style={{
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              border: 'none',
              padding: '0.875rem 1.75rem',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
              transition: 'transform 0.2s',
              boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            + Create New Checklist
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: '1rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '0.75rem',
            color: '#fca5a5',
            marginBottom: '1.5rem',
            fontSize: '0.875rem'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Stats Summary */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '1.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#60a5fa' }}>
              {checklists.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Total Checklists</div>
          </div>

          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '1.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏳</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f59e0b' }}>
              {checklists.filter(c => getOverallStatus(c) === "pending").length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Pending</div>
          </div>

          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '1.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✅</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#10b981' }}>
              {checklists.filter(c => getOverallStatus(c) === "approved").length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Completed</div>
          </div>

          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '1.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>❌</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#ef4444' }}>
              {checklists.filter(c => getOverallStatus(c) === "rejected").length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Rejected</div>
          </div>
        </div>

        {/* Checklists List */}
        {checklists.length === 0 ? (
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '4rem 2rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>📋</div>
            <h3 style={{ color: '#cbd5e1', marginBottom: '0.5rem' }}>No checklists found</h3>
            <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
              Get started by creating your first clearance checklist
            </p>
            <button
              onClick={() => router.push("/offboarding/checklists/create")}
              style={{
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                color: 'white',
                border: 'none',
                padding: '0.875rem 1.75rem',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'transform 0.2s',
                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.4)'
              }}
            >
              Create Checklist
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {checklists.map((checklist) => {
              const overallStatus = getOverallStatus(checklist);
              const items = checklist.items || [];
              const equipment = checklist.equipmentList || [];
              const completedItems = items.filter(i => i.status === "approved").length;
              const totalItems = items.length;
              const completionPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
              const isExpanded = expandedId === checklist._id;

              return (
                <div
                  key={checklist._id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                    transition: 'all 0.3s',
                  }}
                >
                  {/* Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '1.5rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid rgba(148, 163, 184, 0.2)'
                  }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{
                        margin: 0,
                        marginBottom: '0.75rem',
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        color: '#f1f5f9'
                      }}>
                        Checklist #{checklist._id.slice(-8)}
                      </h3>
                      <div style={{ display: 'grid', gap: '0.5rem' }}>
                        <p style={{
                          margin: 0,
                          fontSize: '0.875rem',
                          color: '#94a3b8'
                        }}>
                          🎯 <strong style={{ color: '#cbd5e1' }}>Termination ID:</strong> {checklist.terminationId}
                        </p>
                        <p style={{
                          margin: 0,
                          fontSize: '0.875rem',
                          color: '#94a3b8'
                        }}>
                          📅 <strong style={{ color: '#cbd5e1' }}>Created:</strong> {formatDate(checklist.createdAt)}
                        </p>
                        <p style={{
                          margin: 0,
                          fontSize: '0.875rem',
                          color: '#94a3b8'
                        }}>
                          🔄 <strong style={{ color: '#cbd5e1' }}>Last Updated:</strong> {formatDate(checklist.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: '0.75rem'
                    }}>
                      <div style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        background: `${getStatusColor(overallStatus)}20`,
                        border: `1px solid ${getStatusColor(overallStatus)}40`,
                        color: getStatusColor(overallStatus),
                        fontSize: '0.875rem',
                        fontWeight: '600'
                      }}>
                        {getStatusIcon(overallStatus)} {overallStatus.charAt(0).toUpperCase() + overallStatus.slice(1)}
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => toggleExpand(checklist._id)}
                          style={{
                            background: 'rgba(148, 163, 184, 0.2)',
                            color: '#e2e8f0',
                            border: '1px solid rgba(148, 163, 184, 0.3)',
                            padding: '0.625rem 1.25rem',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(148, 163, 184, 0.3)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(148, 163, 184, 0.2)'}
                        >
                          {isExpanded ? '▲ Collapse' : '▼ Expand'}
                        </button>

                        <button
                          onClick={() => router.push(`/offboarding/checklists/${checklist._id}/update`)}
                          style={{
                            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                            color: 'white',
                            border: 'none',
                            padding: '0.625rem 1.25rem',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            transition: 'transform 0.2s',
                            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        >
                          ✏️ Update
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '0.5rem'
                    }}>
                      <span style={{ fontSize: '0.875rem', color: '#cbd5e1', fontWeight: '600' }}>
                        Overall Progress
                      </span>
                      <span style={{ fontSize: '0.875rem', color: '#60a5fa', fontWeight: '600' }}>
                        {completedItems} / {totalItems} departments ({completionPercentage}%)
                      </span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '10px',
                      background: 'rgba(15, 23, 42, 0.5)',
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                      border: '1px solid rgba(148, 163, 184, 0.2)'
                    }}>
                      <div style={{
                        width: `${completionPercentage}%`,
                        height: '100%',
                        background: completionPercentage === 100 
                          ? 'linear-gradient(90deg, #10b981, #059669)'
                          : 'linear-gradient(90deg, #3b82f6, #2563eb)',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                  </div>

                  {/* Quick Summary */}
                  {!isExpanded && (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '1rem'
                    }}>
                      <div style={{
                        padding: '1rem',
                        background: 'rgba(15, 23, 42, 0.3)',
                        borderRadius: '0.5rem',
                        border: '1px solid rgba(148, 163, 184, 0.2)'
                      }}>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                          Departments
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#60a5fa' }}>
                          {items.length}
                        </div>
                      </div>

                      <div style={{
                        padding: '1rem',
                        background: 'rgba(15, 23, 42, 0.3)',
                        borderRadius: '0.5rem',
                        border: '1px solid rgba(148, 163, 184, 0.2)'
                      }}>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                          Equipment Items
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#a78bfa' }}>
                          {equipment.length}
                        </div>
                      </div>

                      <div style={{
                        padding: '1rem',
                        background: 'rgba(15, 23, 42, 0.3)',
                        borderRadius: '0.5rem',
                        border: '1px solid rgba(148, 163, 184, 0.2)'
                      }}>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                          Access Card
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: '700', color: checklist.cardReturned ? '#10b981' : '#f59e0b' }}>
                          {checklist.cardReturned ? '✅ Returned' : '⏳ Pending'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                      
                      {/* Department Clearances - Detailed */}
                      <div>
                        <h4 style={{
                          fontSize: '1rem',
                          fontWeight: '700',
                          color: '#f1f5f9',
                          marginBottom: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          🏢 Department Clearances ({items.length})
                        </h4>
                        
                        {items.length === 0 ? (
                          <div style={{
                            padding: '2rem',
                            background: 'rgba(15, 23, 42, 0.3)',
                            borderRadius: '0.5rem',
                            textAlign: 'center',
                            color: '#94a3b8'
                          }}>
                            No department clearances added
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gap: '1rem' }}>
                            {items.map((item, index) => (
                              <div
                                key={index}
                                style={{
                                  padding: '1.25rem',
                                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(147, 51, 234, 0.05))',
                                  borderRadius: '0.75rem',
                                  border: `1px solid ${getStatusColor(item.status)}40`
                                }}
                              >
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'start',
                                  marginBottom: '0.75rem'
                                }}>
                                  <h5 style={{
                                    margin: 0,
                                    fontSize: '1.125rem',
                                    fontWeight: '600',
                                    color: '#93c5fd',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                  }}>
                                    {getStatusIcon(item.status)} {item.department}
                                  </h5>
                                  <div style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '0.375rem',
                                    background: `${getStatusColor(item.status)}20`,
                                    border: `1px solid ${getStatusColor(item.status)}40`,
                                    color: getStatusColor(item.status),
                                    fontSize: '0.75rem',
                                    fontWeight: '600'
                                  }}>
                                    {item.status || 'pending'}
                                  </div>
                                </div>

                                {item.comments && (
                                  <div style={{
                                    padding: '0.75rem',
                                    background: 'rgba(15, 23, 42, 0.4)',
                                    borderRadius: '0.5rem',
                                    marginBottom: '0.75rem'
                                  }}>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                                      💬 Comments:
                                    </div>
                                    <div style={{ fontSize: '0.875rem', color: '#e2e8f0' }}>
                                      {item.comments}
                                    </div>
                                  </div>
                                )}

                                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem', color: '#94a3b8' }}>
                                  {item.updatedBy && (
                                    <div>
                                      <span style={{ color: '#cbd5e1' }}>👤 Updated by:</span> {item.updatedBy}
                                    </div>
                                  )}
                                  {item.updatedAt && (
                                    <div>
                                      <span style={{ color: '#cbd5e1' }}>🕒 Updated:</span> {formatDate(item.updatedAt)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Equipment List - Detailed */}
                      <div>
                        <h4 style={{
                          fontSize: '1rem',
                          fontWeight: '700',
                          color: '#f1f5f9',
                          marginBottom: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          💼 Equipment to Return ({equipment.length})
                        </h4>
                        
                        {equipment.length === 0 ? (
                          <div style={{
                            padding: '2rem',
                            background: 'rgba(15, 23, 42, 0.3)',
                            borderRadius: '0.5rem',
                            textAlign: 'center',
                            color: '#94a3b8'
                          }}>
                            No equipment items added
                          </div>
                        ) : (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                            {equipment.map((eq, index) => (
                              <div
                                key={index}
                                style={{
                                  padding: '1rem',
                                  background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.05), rgba(168, 85, 247, 0.05))',
                                  borderRadius: '0.75rem',
                                  border: eq.returned 
                                    ? '1px solid rgba(16, 185, 129, 0.3)' 
                                    : '1px solid rgba(239, 68, 68, 0.3)'
                                }}
                              >
                                <div style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: '0.75rem'
                                }}>
                                  <h5 style={{
                                    margin: 0,
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    color: '#f9a8d4'
                                  }}>
                                    {eq.name}
                                  </h5>
                                  <div style={{
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '0.375rem',
                                    background: eq.returned ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                    border: eq.returned ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(239, 68, 68, 0.4)',
                                    color: eq.returned ? '#10b981' : '#ef4444',
                                    fontSize: '0.75rem',
                                    fontWeight: '600'
                                  }}>
                                    {eq.returned ? '✅ Returned' : '⏳ Not Returned'}
                                  </div>
                                </div>

                                <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.8125rem' }}>
                                  {eq.equipmentId && (
                                    <div style={{ color: '#94a3b8' }}>
                                      <span style={{ color: '#cbd5e1' }}>🔑 ID:</span> {eq.equipmentId}
                                    </div>
                                  )}
                                  {eq.condition && (
                                    <div style={{ color: '#94a3b8' }}>
                                      <span style={{ color: '#cbd5e1' }}>📊 Condition:</span> {eq.condition}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Access Card Status */}
                      <div style={{
                        padding: '1.25rem',
                        background: checklist.cardReturned 
                          ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.05))'
                          : 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.05))',
                        borderRadius: '0.75rem',
                        border: checklist.cardReturned 
                          ? '1px solid rgba(16, 185, 129, 0.3)'
                          : '1px solid rgba(245, 158, 11, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                      }}>
                        <div style={{ fontSize: '2.5rem' }}>
                          {checklist.cardReturned ? '✅' : '⏳'}
                        </div>
                        <div>
                          <h5 style={{
                            margin: 0,
                            marginBottom: '0.25rem',
                            fontSize: '1rem',
                            fontWeight: '700',
                            color: checklist.cardReturned ? '#10b981' : '#f59e0b'
                          }}>
                            Access Card {checklist.cardReturned ? 'Returned' : 'Not Returned'}
                          </h5>
                          <p style={{
                            margin: 0,
                            fontSize: '0.875rem',
                            color: '#94a3b8'
                          }}>
                            {checklist.cardReturned 
                              ? '🎫 Employee has returned their access card'
                              : '🎫 Waiting for employee to return access card'
                            }
                          </p>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Create Button */}
        {checklists.length > 0 && (
          <div style={{
            marginTop: '2rem',
            padding: '2rem',
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
            textAlign: 'center'
          }}>
            <p style={{ color: '#cbd5e1', marginBottom: '1rem', fontSize: '1rem' }}>
              Need to create another checklist?
            </p>
            <button
              onClick={() => router.push("/offboarding/checklists/create")}
              style={{
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                border: 'none',
                padding: '0.875rem 1.75rem',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'transform 0.2s',
                boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              + Create New Checklist
            </button>
          </div>
        )}
      </div>
    </div>
  );
}