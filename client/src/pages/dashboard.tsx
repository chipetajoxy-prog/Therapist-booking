import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, UserCheck, Clock, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ScheduleGrid from "@/components/schedule-grid";
import BookingModal from "@/components/booking-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Plus, UserPlus, Download } from "lucide-react";
import { useState } from "react";

interface DashboardStats {
  todayAppointments: number;
  activeTherapists: number;
  totalPatients: number;
  totalAppointments: number;
}

export default function Dashboard() {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const statCards = [
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments ?? 0,
      icon: CalendarCheck,
      color: "text-primary",
    },
    {
      title: "Active Therapists",
      value: stats?.activeTherapists ?? 0,
      icon: UserCheck,
      color: "text-secondary",
    },
    {
      title: "Available Slots",
      value: 12, // This would be calculated from available slots
      icon: Clock,
      color: "text-available",
    },
    {
      title: "Total Patients",
      value: stats?.totalPatients ?? 0,
      icon: Users,
      color: "text-pending",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="bg-white" data-testid={`stat-card-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Icon className={`${stat.color} text-2xl`} data-testid={`stat-icon-${index}`} />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted" data-testid={`stat-title-${index}`}>
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900" data-testid={`stat-value-${index}`}>
                      {statsLoading ? "..." : stat.value}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => setIsBookingModalOpen(true)} 
            className="bg-primary text-white hover:bg-blue-700"
            data-testid="button-new-booking"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Booking
          </Button>
          <Button 
            variant="outline" 
            className="bg-secondary text-white hover:bg-green-700 border-secondary"
            data-testid="button-add-patient"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Patient
          </Button>
          <Button 
            variant="outline"
            data-testid="button-export-schedule"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Schedule
          </Button>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted" />
            <Input
              type="text"
              placeholder="Search patients, therapists..."
              className="pl-10 w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
          <Button variant="ghost" size="sm" data-testid="button-filter">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Schedule Overview */}
      <ScheduleGrid onSlotClick={setIsBookingModalOpen} />

      {/* Recent Activity and Quick Actions */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white" data-testid="recent-bookings-card">
          <div className="border-b border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Bookings</h3>
          </div>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="text-sm text-muted text-center py-8" data-testid="empty-bookings">
                No recent bookings to display
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white" data-testid="quick-actions-card">
          <div className="border-b border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <CardContent className="p-6 space-y-4">
            <Button
              variant="ghost"
              className="w-full justify-between p-4 bg-gray-50 hover:bg-gray-100"
              data-testid="button-view-schedule"
            >
              <div className="flex items-center space-x-3">
                <CalendarCheck className="text-primary" />
                <span className="font-medium">View Full Schedule</span>
              </div>
              <span>→</span>
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between p-4 bg-gray-50 hover:bg-gray-100"
              data-testid="button-manage-therapists"
            >
              <div className="flex items-center space-x-3">
                <UserCheck className="text-secondary" />
                <span className="font-medium">Manage Therapists</span>
              </div>
              <span>→</span>
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between p-4 bg-gray-50 hover:bg-gray-100"
              data-testid="button-patient-database"
            >
              <div className="flex items-center space-x-3">
                <Users className="text-pending" />
                <span className="font-medium">Patient Database</span>
              </div>
              <span>→</span>
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between p-4 bg-gray-50 hover:bg-gray-100"
              data-testid="button-reports"
            >
              <div className="flex items-center space-x-3">
                <CalendarCheck className="text-accent" />
                <span className="font-medium">Reports & Analytics</span>
              </div>
              <span>→</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
      />
    </div>
  );
}
