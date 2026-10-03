"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { navItems, isNavItemActive } from "@/utils/nav-config";
import { useAuth } from "@/context/auth-context";
import { useCourseOfferings } from "@/hooks/use-course-offerings";
import { NavUser } from "./nav-user";
import Image from "next/image";

function AppSidebarSkeleton() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Skeleton className="h-6 w-45 ml-2 my-1 bg-muted/70" />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {Array.from({ length: 4 }).map((_, i) => (
                <SidebarMenuItem key={i}>
                  <div className="flex items-center gap-3 px-2 py-1.5">
                    <Skeleton className="h-6 w-6 shrink-0 rounded bg-muted/70" />
                    <Skeleton className="h-6 w-full rounded bg-muted/70" />
                  </div>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 px-2 py-1.5">
              <Skeleton className="h-8 w-8 shrink-0 rounded-lg bg-muted/70" />
              <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-3 w-24 rounded bg-muted/70" />
                <Skeleton className="h-3 w-32 rounded bg-muted/70" />
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { user, institution, isLoading } = useAuth();
  const institutionName = institution?.name || "";
  const rawLogoUrl = institution?.logoUrl || "";
  const logoUrl = rawLogoUrl
    ? rawLogoUrl.replace("//minio:", "//localhost:")
    : "";

  const { data: offeringsData, isLoading: isOfferingsLoading } =
    useCourseOfferings();
  const offerings = offeringsData?.data || [];
  const displayedOfferings = offerings.slice(0, 6);
  const hasMoreOfferings = offerings.length > 6;

  if (isLoading) {
    return <AppSidebarSkeleton />;
  }

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        {logoUrl ? (
          <div className="flex items-center w-full h-10 px-2 overflow-hidden">
            <Image
              src={logoUrl}
              alt={`${institutionName} logo`}
              width={240}
              height={40}
              className="h-full w-auto max-w-full object-contain object-left"
              priority
            />
          </div>
        ) : (
          <div className="text-lg font-semibold truncate ml-2">
            {institutionName}
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isAccessible = user?.role
                  ? item.role.includes(user.role)
                  : false;
                const isActive = isNavItemActive(pathname, item.href);

                if (!isAccessible) {
                  return null;
                }

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={
                        <Link
                          href={item.href}
                          className="flex items-center gap-2"
                        >
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      }
                    />
                    {item.title === "Courses" &&
                      user?.role &&
                      ["STUDENT", "LECTURER"].includes(user.role) && (
                        <SidebarMenuSub>
                          {isOfferingsLoading ? (
                            <SidebarMenuSubItem>
                              <SidebarMenuSubButton
                                isActive={false}
                                render={
                                  <div className="h-4 w-full bg-muted/60 animate-pulse rounded" />
                                }
                              />
                            </SidebarMenuSubItem>
                          ) : (
                            <>
                              {displayedOfferings.map((offering) => (
                                <SidebarMenuSubItem key={offering.id}>
                                  <SidebarMenuSubButton
                                    isActive={pathname.startsWith(
                                      `/courses/${offering.id}`,
                                    )}
                                    render={
                                      <Link href={`/courses/${offering.id}`}>
                                        <span className="truncate">
                                          {offering.course.code}
                                        </span>
                                      </Link>
                                    }
                                  />
                                </SidebarMenuSubItem>
                              ))}
                              {(hasMoreOfferings ||
                                displayedOfferings.length === 0) && (
                                <SidebarMenuSubItem>
                                  <SidebarMenuSubButton
                                    isActive={false}
                                    render={
                                      <Link
                                        href={"/courses"}
                                        className="text-muted-foreground hover:bg-muted/40 font-medium"
                                      >
                                        {displayedOfferings.length === 0
                                          ? "Browse All Courses"
                                          : "View All Courses"}
                                      </Link>
                                    }
                                  />
                                </SidebarMenuSubItem>
                              )}
                            </>
                          )}
                        </SidebarMenuSub>
                      )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser
          user={{
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
            email: user?.email || "",
            avatar: "",
          }}
        />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
