import { Link, useLocation } from "wouter";
import { CalendarCheck, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Header() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", current: location === "/" },
    { name: "Schedule", href: "/schedule", current: location === "/schedule" },
    { name: "Therapists", href: "/therapists", current: location === "/therapists" },
    { name: "Patients", href: "/patients", current: location === "/patients" },
  ];

  return (
    <header className="bg-white shadow-sm border-b border-gray-200" data-testid="header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <CalendarCheck className="text-primary text-xl" data-testid="logo-icon" />
              <h1 className="text-xl font-bold text-gray-900" data-testid="logo-text">TherapyBook</h1>
            </div>
            <span className="text-sm text-muted" data-testid="subtitle">Department Booking System</span>
          </div>

          <nav className="hidden md:flex space-x-8" data-testid="navigation">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <a
                  className={`pb-2 px-1 text-sm font-medium transition-colors ${
                    item.current
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted hover:text-gray-900"
                  }`}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  {item.name}
                </a>
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 text-muted hover:text-gray-900 hover:bg-gray-100 rounded-full"
              data-testid="button-notifications"
            >
              <Bell className="w-4 h-4" />
            </Button>
            <div className="flex items-center space-x-2">
              <Avatar className="w-8 h-8" data-testid="user-avatar">
                <AvatarImage 
                  src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=40&h=40" 
                  alt="User avatar" 
                />
                <AvatarFallback>SW</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-gray-900" data-testid="user-name">
                Dr. Sarah Wilson
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
