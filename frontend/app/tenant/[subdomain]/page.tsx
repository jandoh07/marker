"use client";
import { useParams } from "next/navigation";

const TenantPage = () => {
  const params = useParams();
  return <div>TenantPage: {params.subdomain}</div>;
};

export default TenantPage;
