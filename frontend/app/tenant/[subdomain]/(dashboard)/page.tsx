"use client";

import { useAuth } from "@/context/auth-context";

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();
  return (
    <div>
      Dashboard{" "}
      {isAuthenticated
        ? `Authenticated as ${user?.firstName} ${user?.lastName} ${user?.email} ${user?.role} ${user?.institutionId} ${user?.createdAt} ${user?.updatedAt}`
        : "Not Authenticated"}
    </div>
  );
};

export default Dashboard;
