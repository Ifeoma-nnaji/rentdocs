import { useState } from "react";
import "./Notifications.css";

function Notifications() {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "rent",
      title: "Rent payment due",
      message:
        "A rent payment is due soon. Review the tenancy and payment record.",
      date: "Today",
      time: "09:30",
      read: false,
    },
    {
      id: 2,
      type: "expiry",
      title: "Tenancy expiry approaching",
      message: "A tenancy agreement is approaching its expiry date.",
      date: "Yesterday",
      time: "14:20",
      read: false,
    },
    {
      id: 3,
      type: "maintenance",
      title: "Maintenance request",
      message:
        "A maintenance issue has been recorded and may require your attention.",
      date: "2 days ago",
      time: "11:45",
      read: true,
    },
    {
      id: 4,
      type: "notice",
      title: "Tenant notice received",
      message: "A tenant has submitted a notice that may require your review.",
      date: "3 days ago",
      time: "16:10",
      read: true,
    },
  ]);

  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((notification) => !notification.read)
      : notifications;

  const getIcon = (type) => {
    switch (type) {
      case "rent":
        return "₿";
      case "expiry":
        return "⌛";
      case "maintenance":
        return "🔧";
      case "notice":
        return "!";
      default:
        return "i";
    }
  };

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  };

  const removeNotification = (id) => {
    setNotifications((current) =>
      current.filter((notification) => notification.id !== id),
    );
  };

  return (
    <div className="notifications-page">
      <div className="welcome-row">
        <div>
          <h1>Notifications</h1>
          <p>Stay up to date with important activity across your properties.</p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            className="mark-all-button"
            onClick={markAllAsRead}
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* SUMMARY */}

      <div className="notification-summary">
        <div className="notification-summary-card">
          <span>All notifications</span>
          <strong>{notifications.length}</strong>
        </div>

        <div className="notification-summary-card">
          <span>Unread</span>
          <strong className="unread-number">{unreadCount}</strong>
        </div>

        <div className="notification-summary-card">
          <span>Rent alerts</span>
          <strong>
            {notifications.filter((item) => item.type === "rent").length}
          </strong>
        </div>

        <div className="notification-summary-card">
          <span>Property alerts</span>
          <strong>
            {
              notifications.filter(
                (item) => item.type === "expiry" || item.type === "maintenance",
              ).length
            }
          </strong>
        </div>
      </div>

      {/* FILTER */}

      <div className="notification-toolbar">
        <div>
          <h2>Recent notifications</h2>
          <p>Important updates requiring your attention.</p>
        </div>

        <div className="notification-filters">
          <button
            type="button"
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>

          <button
            type="button"
            className={filter === "unread" ? "active" : ""}
            onClick={() => setFilter("unread")}
          >
            Unread
          </button>
        </div>
      </div>

      {/* NOTIFICATIONS */}

      <div className="notification-card">
        {filteredNotifications.length === 0 ? (
          <div className="empty-notifications">
            <div className="notification-empty-icon">✓</div>

            <h3>You're all caught up</h3>

            <p>There are no unread notifications requiring your attention.</p>
          </div>
        ) : (
          <div className="notification-list">
            {filteredNotifications.map((notification) => (
              <div
                className={`notification-row ${
                  !notification.read ? "unread" : ""
                }`}
                key={notification.id}
              >
                <div className={`notification-icon ${notification.type}`}>
                  {getIcon(notification.type)}
                </div>

                <div className="notification-main">
                  <div className="notification-title-row">
                    <strong>{notification.title}</strong>

                    {!notification.read && (
                      <span className="new-badge">New</span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <span className="notification-time">
                    {notification.date} · {notification.time}
                  </span>
                </div>

                <div className="notification-actions">
                  {!notification.read && (
                    <button
                      type="button"
                      className="read-button"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark read
                    </button>
                  )}

                  <button
                    type="button"
                    className="dismiss-button"
                    onClick={() => removeNotification(notification.id)}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* NOTIFICATION SETTINGS PREVIEW */}

      <div className="notification-settings-card">
        <div className="notification-settings-icon">⚙</div>

        <div>
          <strong>Notification preferences</strong>

          <p>Notification preferences can be managed from Settings.</p>
        </div>
      </div>
    </div>
  );
}

export default Notifications;
