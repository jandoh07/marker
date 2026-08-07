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
import { navItems, PLACEHOLDER_COURSES } from "@/utils/nav-config";
import { useAuth } from "@/context/auth-context";
import { NavUser } from "./nav-user";
import Image from "next/image";

export function AppSidebar() {
  const pathname = usePathname();
  const { user, institution } = useAuth();
  const logoUrl = "";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        {/* TODO: Add institution logo */}
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={`${institution?.name || ""} logo`}
            className="h-8 w-8 shrink-0 rounded-md object-contain"
          />
        ) : (
          <div className="text-lg font-semibold truncate ml-2">
            {institution?.name || ""}
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {/* <SidebarGroupLabel>Manage</SidebarGroupLabel> */}
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isAccessible = user?.role
                  ? item.role.includes(user.role)
                  : false;
                const isActive = pathname.startsWith(item.href);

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
                    {item.title === "Courses" && user?.role === "STUDENT" && (
                      <SidebarMenuSub>
                        {PLACEHOLDER_COURSES.map((course) => (
                          <SidebarMenuSubItem key={course.id}>
                            <SidebarMenuSubButton
                              isActive={false}
                              render={<a href={"#"}>{course.name}</a>}
                            />
                          </SidebarMenuSubItem>
                        ))}
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            isActive={false}
                            render={
                              <a
                                href={"#"}
                                className="text-muted-foreground bg-muted/10 hover:bg-muted/40"
                              >
                                View All Courses
                              </a>
                            }
                          />
                        </SidebarMenuSubItem>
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
