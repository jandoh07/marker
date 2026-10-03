"use client";

import { useState } from "react";
import {
  useUserSessions,
  useRevokeSession,
  useRevokeOtherSessions,
} from "@/hooks/use-account";
import { parseUserAgent } from "@/lib/user-agent";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Globe,
  Laptop,
  Loader2,
  LogOut,
  Monitor,
  Shield,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";

export function ActiveSessionsCard() {
  const { data: sessions, isLoading } = useUserSessions();
  const revokeSession = useRevokeSession();
  const revokeOtherSessions = useRevokeOtherSessions();

  const [revokingId, setRevokingId] = useState<string | null>(null);

  const activeSessions = sessions?.active || [];
  const recentSessions = sessions?.recent || [];
  const otherActiveSessionsCount = activeSessions.filter(
    (s) => !s.isCurrent,
  ).length;

  const getDeviceIcon = (ua: string) => {
    const { deviceType } = parseUserAgent(ua);
    switch (deviceType) {
      case "mobile":
        return <Smartphone className="h-5 w-5 text-primary" />;
      case "tablet":
        return <Tablet className="h-5 w-5 text-primary" />;
      default:
        return <Laptop className="h-5 w-5 text-primary" />;
    }
  };

  const handleRevoke = async (sessionId: string) => {
    setRevokingId(sessionId);
    try {
      await revokeSession.mutateAsync(sessionId);
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeOthers = async () => {
    await revokeOtherSessions.mutateAsync();
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle>Connected Devices & Sessions</CardTitle>
            </div>
            <CardDescription>
              Manage devices where your account is currently signed in.
            </CardDescription>
          </div>

          {otherActiveSessionsCount > 0 && (
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button
                    variant="destructive"
                    size="sm"
                    className="text-white bg-destructive/60 hover:bg-destructive w-full sm:w-auto"
                    disabled={revokeOtherSessions.isPending}
                  >
                    {revokeOtherSessions.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="mr-2 h-4 w-4" />
                    )}
                    Revoke All Other Sessions
                  </Button>
                }
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Revoke other sessions?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will immediately log you out of all other browsers and
                    devices ({otherActiveSessionsCount} other{" "}
                    {otherActiveSessionsCount === 1 ? "session" : "sessions"}).
                    You will remain logged in on this current device.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={handleRevokeOthers}
                    className="bg-destructive/70 text-white hover:bg-destructive"
                  >
                    Revoke Sessions
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : activeSessions.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No active sessions found.
          </p>
        ) : (
          <div className="space-y-3">
            {activeSessions.map((session) => {
              const { browser, os } = parseUserAgent(session.userAgent);
              const createdDate = new Date(session.createdAt);
              const formattedDate = createdDate.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
              const formattedTime = createdDate.toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={session.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-4 transition-colors ${
                    session.isCurrent
                      ? "bg-primary/5 border-primary/25 shadow-xs"
                      : "bg-muted/5 border-border hover:bg-muted/15"
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div className="p-2.5 rounded-xl border bg-background shrink-0 mt-0.5 sm:mt-0">
                      {getDeviceIcon(session.userAgent)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">
                          {browser} on {os}
                        </span>
                        {session.isCurrent && (
                          <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1" />
                            Current Session
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-card-foreground/70 flex-wrap">
                        <span className="flex items-center gap-1 font-mono">
                          <Globe className="h-3 w-3" />
                          {session.ipAddress}
                        </span>
                        <span>•</span>
                        <span>
                          Signed in {formattedDate} at {formattedTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end">
                    {session.isCurrent ? (
                      <span className="text-xs font-medium text-card-foreground/80 px-2 py-1">
                        Active on this device
                      </span>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        disabled={revokingId === session.id}
                        onClick={() => handleRevoke(session.id)}
                      >
                        {revokingId === session.id ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                        ) : (
                          <Trash2 className="h-4 w-4 mr-1.5" />
                        )}
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {recentSessions.length > 0 && (
          <div className="pt-4 border-t space-y-2">
            <span className="text-xs font-semibold text-card-foreground/80 uppercase tracking-wider block">
              Recent Inactive Sessions (Past 24 Hours)
            </span>
            <div className="space-y-2">
              {recentSessions.slice(0, 3).map((session) => {
                const { browser, os } = parseUserAgent(session.userAgent);
                return (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-dashed bg-muted/5 text-card-foreground/70 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Monitor className="h-4 w-4 opacity-60" />
                      <span>
                        {browser} on {os} ({session.ipAddress})
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-card-foreground/80 text-[10px] border-card-foreground/50"
                    >
                      {session.isRevoked ? "Revoked" : "Expired"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
