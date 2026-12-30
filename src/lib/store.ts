"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seededBookings, type Booking } from "@/lib/data";

export type DemoRole = "Guest" | "Renter" | "Owner" | "Admin";

type RentalStore = {
  role: DemoRole;
  bookings: Booking[];
  setRole: (role: DemoRole) => void;
  addBooking: (booking: Booking) => void;
};

export const useRentalStore = create<RentalStore>()(
  persist(
    (set) => ({
      role: "Guest",
      bookings: seededBookings,
      setRole: (role) => set({ role }),
      addBooking: (booking) =>
        set((state) => ({
          bookings: state.bookings.some((item) => item.id === booking.id)
            ? state.bookings
            : [booking, ...state.bookings],
        })),
    }),
    {
      name: "dhar-demo-state",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ role: state.role, bookings: state.bookings }),
    },
  ),
);
