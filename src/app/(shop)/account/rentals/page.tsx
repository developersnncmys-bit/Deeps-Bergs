"use client";

import { useEffect, useState } from "react";
import type { Rental } from "@/lib/rentals/mock";
import { loadRentals } from "@/lib/rentals/mock";
import { RentalsList } from "@/components/account/RentalsList";

export default function RentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([]);

  useEffect(() => {
    setRentals(loadRentals());
  }, []);

  return <RentalsList rentals={rentals} />;
}
