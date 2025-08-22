import ScheduleGrid from "@/components/schedule-grid";
import BookingModal from "@/components/booking-modal";
import { useState } from "react";

export default function Schedule() {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" data-testid="page-title">
          Schedule Management
        </h1>
        <p className="text-gray-600" data-testid="page-description">
          View and manage appointments across all therapists
        </p>
      </div>

      <ScheduleGrid onSlotClick={setIsBookingModalOpen} />

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
      />
    </div>
  );
}
