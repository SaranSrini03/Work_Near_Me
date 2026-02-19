"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";

interface Notification {
  id: string;
  type: string;
  message: string;
}

interface NotificationPanelProps {
  notifications: Notification[];
  language: "en" | "ta" | "hi";
}

export function NotificationPanel({ notifications }: NotificationPanelProps) {
  const displayNotifications = notifications.length > 0 ? notifications : [{ id: "default", type: "info", message: "Post a job or enable AI Auto-Call to see alerts here." }];
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
      <p className="text-sm font-medium text-zinc-100">Notifications</p>
      <div className="mt-4 space-y-2">
        {displayNotifications.map((notif) => (
          <Alert key={notif.id} variant={notif.type === "warning" ? "destructive" : "default"} className="border-zinc-800 bg-zinc-900/50">
            <AlertDescription className="text-sm text-zinc-300">{notif.message}</AlertDescription>
          </Alert>
        ))}
      </div>
    </div>
  );
}
