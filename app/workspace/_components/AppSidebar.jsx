"use client"
import React from 'react'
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
} from "@/components/ui/sidebar"
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import NextLink from 'next/link'
import { Book, Compass, LayoutDashboard, PencilRulerIcon, UserCircle2Icon, WalletCards } from 'lucide-react'
import { usePathname } from 'next/navigation'
import AddNewCourseDialog from './AddNewCourseDialog'

const SideBarOptions = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    path: '/workspace'
  },
  {
    title: 'My Learning',
    icon: Book,
    path: '/workspace/my-courses'
  },
  {
    title: 'Explore Courses',
    icon: Compass,
    path: '/workspace/explore'
  },
  {
    title: 'AI Tools',
    icon: PencilRulerIcon,
    path: '/workspace/ai-tools'
  },
  {
    title: 'Billing',
    icon: WalletCards,
    path: '/workspace/billing'
  },
  {
    title: 'Profile',
    icon: UserCircle2Icon,
    path: '/workspace/profile'
  }
]

function AppSidebar() {
  const path = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Image
          src="/logo.svg"
          alt="logo"
          width={80}
          height={60}
          className="w-20 h-auto"
          style={{ height: 'auto' }}
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          {/* Neutral Black Button */}
          <AddNewCourseDialog>
            <Button className="w-full bg-black text-white font-medium rounded-lg hover:bg-neutral-800">
              Create New Course
            </Button>
          </AddNewCourseDialog>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {SideBarOptions.map((item, index) => {
                const isActive = path === item.path;

                return (
                  <SidebarMenuItem key={index}>
                    <SidebarMenuButton asChild>
                      <NextLink
                        href={item.path}
                        className={`flex items-center gap-3 text-[16px] px-4 py-3 rounded-lg transition-all duration-200
                          ${isActive
                            ? 'bg-purple-50 text-purple-500 font-medium'
                            : 'text-gray-700 hover:bg-purple-50 hover:text-purple-300'}
                        `}
                      >
                        <item.icon
                          className={`h-6 w-6 ${isActive ? 'text-purple-500' : 'text-gray-600'}`}
                        />
                        <span>{item.title}</span>
                      </NextLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  )
}

export default AppSidebar
