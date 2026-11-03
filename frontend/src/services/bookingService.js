
const API_BASE = "/api";

// =====================================================
// SHARED API REQUEST
// =====================================================

async function bookingRequest(path, options = {}) {
  const method = options.method || "GET";
  const token = options.token;
  const body = options.body;

  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: method,
      headers: headers,
      body: body !== undefined
        ? JSON.stringify(body)
        : undefined,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error(
        data?.message || `Request failed: ${response.status}`
      );

      error.status = response.status;
      throw error;
    }

    return data;

  } catch (error) {
    console.error("Booking API Error:", error);

    if (error instanceof TypeError) {
      throw new Error(
        "Cannot connect to HustleHub+. Check that the backend is running."
      );
    }

    throw error;
  }
}

// =====================================================
// CLIENT BOOKING FUNCTIONS
// =====================================================

export function createBooking(token, gigId) {
  return bookingRequest("/bookings", {
    method: "POST",
    token: token,
    body: {
      gigId: gigId,
    },
  });
}

export function getMyBookings(token) {
  return bookingRequest("/bookings/mine", {
    token: token,
  });
}

export function getBookingById(token, bookingId) {
  return bookingRequest(
    `/bookings/${encodeURIComponent(bookingId)}`,
    {
      token: token,
    }
  );
}

export function getMyTransactions(token) {
  return bookingRequest("/transactions/mine", {
    token: token,
  });
}

// =====================================================
// FREELANCER BOOKING FUNCTIONS
// =====================================================

export function getFreelancerBookings(token) {
  return bookingRequest("/bookings/freelancer", {
    token: token,
  });
}

export function getFreelancerIncome(token) {
  return bookingRequest("/transactions/income", {
    token: token,
  });
}

// Fetch the authenticated freelancer's financial summary.
// The backend currently supports only the 2027 tax year.
export function getFinancialSummary(token) {
  return bookingRequest(
    "/transactions/financial-summary?taxYear=2027",
    {
      token: token,
    }
  );
}
