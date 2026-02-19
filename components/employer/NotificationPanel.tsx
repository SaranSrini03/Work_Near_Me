"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  const displayNotifications =
    notifications.length > 0
      ? notifications
      : [
          {
            id: "default",
            type: "info",
            message: "Post a job or enable AI Auto-Call to see alerts here.",
          },
        ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {displayNotifications.map((notif) => (
          <Alert
            key={notif.id}
            variant={notif.type === "warning" ? "destructive" : "default"}
          >
            <AlertDescription className="text-sm">{notif.message}</AlertDescription>
          </Alert>
        ))}
      </CardContent>
    </Card>
  );
}
