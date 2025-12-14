// app/notifications/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/app/utils/axiosInstance";

type Notification = {
  _id: string;
  to: string;
  type: string;
  message: string;
  readStatus: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadNotifications();
    // Load read IDs from localStorage
    const savedReadIds = localStorage.getItem('readNotificationIds');
    if (savedReadIds) {
      setReadIds(new Set(JSON.parse(savedReadIds)));
    }
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/time-management/notification-log");
      const notifData = Array.isArray(response.data) 
        ? response.data 
        : response.data?.data || [];
      setNotifications(notifData);
    } catch (err: any) {
      console.error("Failed to load notifications:", err);
      setError(err.response?.data?.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (notificationId: string) => {
    const newReadIds = new Set(readIds);
    newReadIds.add(notificationId);
    setReadIds(newReadIds);
    localStorage.setItem('readNotificationIds', JSON.stringify(Array.from(newReadIds)));
  };

  const markAllAsRead = () => {
    const allIds = new Set(notifications.map(n => n._id));
    setReadIds(allIds);
    localStorage.setItem('readNotificationIds', JSON.stringify(Array.from(allIds)));
  };

  const isRead = (notificationId: string) => readIds.has(notificationId);

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !isRead(n._id);
    if (filter === "read") return isRead(n._id);
    return true;
  });

  const unreadCount = notifications.filter(n => !isRead(n._id)).length;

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
        ⏳ Loading notifications...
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
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <div>
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: '700',
              background: 'linear-gradient(90deg, #60a5fa, #a78bfa, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0,
              marginBottom: '0.5rem'
            }}>
              🔔 Notifications
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={loadNotifications}
              style={{
                background: 'rgba(148, 163, 184, 0.1)',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                color: '#e2e8f0',
                padding: '0.75rem 1.5rem',
                cursor: 'pointer',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(148, 163, 184, 0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(148, 163, 184, 0.1)'}
            >
              🔄 Refresh
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white',
                  border: 'none',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  transition: 'transform 0.2s',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                ✓ Mark All as Read
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div style={{
          background: 'rgba(30, 41, 59, 0.5)',
          backdropFilter: 'blur(20px)',
          borderRadius: '0.75rem',
          padding: '0.5rem',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          marginBottom: '1.5rem',
          display: 'flex',
          gap: '0.5rem'
        }}>
          {(['all', 'unread', 'read'] as const).map((filterType) => (
            <button
              key={filterType}
              onClick={() => setFilter(filterType)}
              style={{
                flex: 1,
                padding: '0.75rem',
                background: filter === filterType 
                  ? 'linear-gradient(135deg, #3b82f6, #2563eb)' 
                  : 'transparent',
                color: filter === filterType ? 'white' : '#94a3b8',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '600',
                transition: 'all 0.2s',
                textTransform: 'capitalize'
              }}
              onMouseEnter={(e) => {
                if (filter !== filterType) {
                  e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (filter !== filterType) {
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              {filterType} {filterType === 'unread' && unreadCount > 0 && `(${unreadCount})`}
            </button>
          ))}
        </div>

        {/* Stats */}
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
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📬</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#60a5fa' }}>
              {notifications.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Total Notifications</div>
          </div>

          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '1.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔴</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#ef4444' }}>
              {unreadCount}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Unread</div>
          </div>

          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '1.5rem',
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✅</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#10b981' }}>
              {notifications.filter(n => isRead(n._id)).length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Read</div>
          </div>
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

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <div style={{
            background: 'rgba(30, 41, 59, 0.5)',
            backdropFilter: 'blur(20px)',
            borderRadius: '1rem',
            padding: '4rem 2rem',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>🔔</div>
            <h3 style={{ color: '#cbd5e1', marginBottom: '0.5rem' }}>
              {filter === 'all' ? 'No notifications yet' : `No ${filter} notifications`}
            </h3>
            <p style={{ color: '#94a3b8' }}>
              {filter === 'all' ? "You'll see notifications here when you receive them" : `All notifications are ${filter === 'unread' ? 'read' : 'unread'}`}
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredNotifications.map((notification) => {
              const notificationIsRead = isRead(notification._id);
              
              return (
                <div
                  key={notification._id}
                  style={{
                    background: notificationIsRead
                      ? 'rgba(30, 41, 59, 0.5)' 
                      : 'rgba(30, 58, 95, 0.5)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    border: notificationIsRead
                      ? '1px solid rgba(148, 163, 184, 0.2)' 
                      : '1px solid rgba(59, 130, 246, 0.4)',
                    borderLeft: notificationIsRead
                      ? '4px solid rgba(148, 163, 184, 0.3)' 
                      : '4px solid #3b82f6',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                  onClick={() => !notificationIsRead && markAsRead(notification._id)}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        padding: '0.375rem 0.75rem',
                        background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        color: 'white',
                        borderRadius: '0.375rem',
                        textTransform: 'uppercase'
                      }}>
                        {notification.type}
                      </span>
                      {!notificationIsRead && (
                        <span style={{
                          fontSize: '0.625rem',
                          fontWeight: '700',
                          padding: '0.25rem 0.5rem',
                          background: '#ef4444',
                          color: 'white',
                          borderRadius: '0.375rem'
                        }}>
                          NEW
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {new Date(notification.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  <p style={{
                    fontSize: '1rem',
                    lineHeight: '1.6',
                    color: '#f1f5f9',
                    margin: 0,
                    marginBottom: '0.75rem'
                  }}>
                    {notification.message}
                  </p>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid rgba(148, 163, 184, 0.1)'
                  }}>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      👤 Recipient: {notification.to}
                    </span>
                    {!notificationIsRead && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification._id);
                        }}
                        style={{
                          padding: '0.375rem 0.75rem',
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        ✓ Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}