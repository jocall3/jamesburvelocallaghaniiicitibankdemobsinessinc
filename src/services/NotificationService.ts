import { useState, useEffect } from 'react';

// --- Type Definitions ---

/**
 * Defines the severity or type of the notification.
 */
export type NotificationType = 'success' | 'error' | 'info' | 'warning';

/**
 * Defines the application domain the notification originated from.
 */
export type NotificationDomain = 'Sales' | 'Partners' | 'System' | 'General' | 'Marketing';

/**
 * Represents a single notification object.
 */
export interface Notification {
  /** Unique identifier for the notification. */
  id: string;
  /** The type or severity of the notification. */
  type: NotificationType;
  /** A short, bold title for the notification. */
  title: string;
  /** The main content or message of the notification. */
  message: string;
  /** The date and time when the notification was created. */
  timestamp: Date;
  /** A flag indicating if the user has read the notification. */
  read: boolean;
  /** The application domain this notification belongs to. */
  domain: NotificationDomain;
  /** An optional URL to navigate to when the notification is clicked. */
  actionLink?: string;
  /** Differentiates between a persistent notification and a temporary toast. */
  isToast?: boolean;
  /** For toasts, the duration in milliseconds before it auto-dismisses. */
  duration?: number;
}

/**
 * A function type for listeners that subscribe to notification updates.
 */
type NotificationListener = (notifications: Notification[]) => void;


// --- Notification Service (Singleton Class) ---

/**
 * A singleton class that manages the state of all notifications in the application.
 * It uses the observer pattern to notify subscribers (like React components) of changes.
 */
class NotificationService {
  private notifications: Notification[] = [];
  private listeners: NotificationListener[] = [];
  private nextId = 1;

  constructor() {
    this.generateMockNotifications();
  }

  /**
   * Generates a simple unique ID for a new notification.
   */
  private generateUUID(): string {
    return `notif-${this.nextId++}-${Date.now()}`;
  }

  /**
   * Populates the service with some initial notifications for demonstration purposes.
   */
  private generateMockNotifications() {
    this.notifications = [
      {
        id: this.generateUUID(),
        type: 'info',
        title: 'System Update Scheduled',
        message: 'A system update is scheduled for this Sunday at 2:00 AM. Expect brief downtime.',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        read: false,
        domain: 'System',
      },
      {
        id: this.generateUUID(),
        type: 'success',
        title: 'Partner Onboarded',
        message: 'Global Solutions Co. has completed their onboarding process and is now active.',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        read: false,
        domain: 'Partners',
        actionLink: '/megadashboard/ecosystem',
      },
      {
        id: this.generateUUID(),
        type: 'warning',
        title: 'High-Value Deal Stale',
        message: 'The deal "Project Quantum Leap Ltd." worth $250,000 has had no activity in 14 days.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        read: true,
        domain: 'Sales',
        actionLink: '/megadashboard/pipeline',
      },
      {
        id: this.generateUUID(),
        type: 'error',
        title: 'Data Sync Failed',
        message: 'Failed to sync with external CRM. Please check integration settings or try again.',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        read: true,
        domain: 'System',
      },
    ];
  }

  /**
   * Notifies all subscribed listeners of the current state of notifications.
   */
  private notifyListeners() {
    // Create a new array copy to ensure immutability for subscribers
    const notificationsCopy = [...this.notifications];
    this.listeners.forEach(listener => listener(notificationsCopy));
  }

  /**
   * Allows a component or module to subscribe to notification changes.
   * @param listener The callback function to execute when notifications change.
   * @returns An unsubscribe function to be called for cleanup.
   */
  public subscribe(listener: NotificationListener): () => void {
    this.listeners.push(listener);
    listener([...this.notifications]); // Immediately provide the current state to the new subscriber
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Gets a copy of the current notifications array.
   */
  public getNotifications(): Notification[] {
    return [...this.notifications];
  }

  /**
   * Adds a new notification to the store and notifies listeners.
   * Handles both persistent notifications and auto-dismissing toasts.
   * @param notification The partial notification object to add.
   */
  public addNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Notification {
    const newNotification: Notification = {
      id: this.generateUUID(),
      timestamp: new Date(),
      read: false,
      ...notification,
    };

    this.notifications.unshift(newNotification); // Add new notifications to the top of the list
    this.notifyListeners();

    // If it's a toast, set a timeout to remove it after its duration
    if (newNotification.isToast) {
      setTimeout(() => {
        this.deleteNotification(newNotification.id);
      }, newNotification.duration || 5000);
    }
    return newNotification;
  }

  /**
   * A convenience method for showing a temporary toast notification.
   * @param title The title of the toast.
   * @param message The message content of the toast.
   * @param type The severity type of the toast.
   * @param duration How long the toast should be visible (in ms).
   */
  public showToast(title: string, message: string, type: NotificationType = 'info', duration: number = 5000) {
    this.addNotification({
      title,
      message,
      type,
      domain: 'General',
      isToast: true,
      duration,
    });
  }

  /**
   * Marks a specific notification as read.
   * @param id The ID of the notification to mark as read.
   */
  public markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification && !notification.read) {
      notification.read = true;
      this.notifyListeners();
    }
  }

  /**
   * Marks all unread notifications as read.
   */
  public markAllAsRead(): void {
    let changed = false;
    this.notifications.forEach(n => {
      if (!n.read) {
        n.read = true;
        changed = true;
      }
    });
    if (changed) {
      this.notifyListeners();
    }
  }

  /**
   * Deletes a notification from the store by its ID.
   * @param id The ID of the notification to delete.
   */
  public deleteNotification(id: string): void {
    const initialLength = this.notifications.length;
    this.notifications = this.notifications.filter(n => n.id !== id);
    if (this.notifications.length < initialLength) {
      this.notifyListeners();
    }
  }

  /**
   * Clears all notifications, optionally filtering by domain.
   * @param domain If provided, only notifications from this domain will be cleared.
   */
  public clearAll(domain?: NotificationDomain): void {
    const initialLength = this.notifications.length;
    if (domain) {
      this.notifications = this.notifications.filter(n => n.domain !== domain);
    } else {
      this.notifications = [];
    }
     if (this.notifications.length < initialLength) {
      this.notifyListeners();
    }
  }
}

/**
 * A singleton instance of the NotificationService.
 * Import this instance to interact with the service from anywhere in the app.
 */
export const notificationService = new NotificationService();


// --- React Hook for easy integration ---

/**
 * A custom React hook to subscribe to the NotificationService and interact with it.
 * This is the preferred way to use the notification system within React components.
 *
 * @example
 * const { persistentNotifications, toasts, unreadCount, showToast } = useNotifications();
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>(notificationService.getNotifications());

  useEffect(() => {
    // Subscribe to the service on component mount
    const unsubscribe = notificationService.subscribe(setNotifications);
    // Unsubscribe on component unmount to prevent memory leaks
    return () => unsubscribe();
  }, []);

  // Derived state, memoized for performance (though React will handle this well)
  const unreadCount = notifications.filter(n => !n.read && !n.isToast).length;
  const toasts = notifications.filter(n => n.isToast);
  const persistentNotifications = notifications.filter(n => !n.isToast);

  return {
    // State
    allNotifications: notifications,
    persistentNotifications,
    toasts,
    unreadCount,

    // Methods (bound to the service instance for correct `this` context)
    addNotification: notificationService.addNotification.bind(notificationService),
    showToast: notificationService.showToast.bind(notificationService),
    markAsRead: notificationService.markAsRead.bind(notificationService),
    markAllAsRead: notificationService.markAllAsRead.bind(notificationService),
    deleteNotification: notificationService.deleteNotification.bind(notificationService),
    clearAll: notificationService.clearAll.bind(notificationService),
  };
};