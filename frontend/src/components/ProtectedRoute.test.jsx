import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthContext } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

function renderProtectedRoute(isAuthenticated) {
  return render(
    <MemoryRouter initialEntries={["/profile"]}>
      <AuthContext.Provider value={{ isAuthenticated }}>
        <Routes>
          <Route
            path="/login"
            element={<h1>Login destination</h1>}
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <h1>Private profile content</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe("Protected route", () => {
  it("redirects logged-out users without displaying private content", async () => {
    renderProtectedRoute(false);

    expect(
      await screen.findByRole("heading", {
        name: "Login destination",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Private profile content",
      })
    ).not.toBeInTheDocument();
  });

  it("displays protected content for logged-in users", () => {
    renderProtectedRoute(true);

    expect(
      screen.getByRole("heading", {
        name: "Private profile content",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Login destination",
      })
    ).not.toBeInTheDocument();
  });
});