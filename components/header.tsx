"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Briefcase, User, LogOut, LayoutDashboard, MessageSquare } from "lucide-react"

export function Header() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const isLanding = pathname === "/"

  const linkClasses = (href: string) => {
    const isActive = pathname === href || (href !== "/" && pathname.startsWith(href))
    return [
      "text-sm font-medium transition-colors",
      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    ].join(" ")
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="text-foreground">InteU</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            href={user ? (user.role === "student" ? "/student/dashboard" : "/company/dashboard") : "/login"}
            className={linkClasses(user ? (user.role === "student" ? "/student" : "/company") : "/login")}
          >
            Dashboard
          </Link>
          <Link href={(!user && isLanding) ? "/login" : "/jobs"} className={linkClasses("/jobs")}>Browse Jobs</Link>
          <Link href={(!user && isLanding) ? "/login" : "/community"} className={linkClasses("/community")}> 
            Community
          </Link>
          {(!user || user.role !== "student") && (
            <Link href={(!user && isLanding) ? "/login" : "/career-path"} className={linkClasses("/career-path")}>
              Career Path
            </Link>
          )}
          <Link href={(!user && isLanding) ? "/login" : "/messages"} className={linkClasses("/messages")}>
            Messages
          </Link>
          <Link
            href={(!user && isLanding)
              ? "/login"
              : user && user.role === "student" && !user.isPremium
              ? "/student/get-premium"
              : "/interview-practice"}
            className={linkClasses("/interview-practice")}
          >
            Interview
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                    <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    <p className="text-xs leading-none text-muted-foreground capitalize mt-1">{user.role} Account</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    href={user.role === "student" ? "/student/dashboard" : "/company/dashboard"}
                    className="cursor-pointer"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                {user.role === "student" && (
                  <DropdownMenuItem asChild>
                    <Link href="/student/profile" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    logout()
                    router.push("/")
                  }}
                  className="cursor-pointer text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
