// pages/BookingLookup.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getBookingById } from "../services/api";
import Loader from "../components/Loader";
import BookingSuccess from "./BookingSuccess";

export default function BookingLookup() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookingById(id)
      .then(setBooking)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader fullScreen label="Looking up your booking..." />;

  if (error || !booking) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-5 text-center">
        <p className="text-clay">We couldn't find a booking with ID “{id}”.</p>
        <Link to="/book" className="text-brass underline-offset-4 hover:underline">
          Make a new booking
        </Link>
      </div>
    );
  }

  return <BookingSuccess booking={booking} />;
}
