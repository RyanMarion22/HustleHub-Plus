import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import Login from "./Login";
import AuthProvider from "../context/AuthProvider";
import { loginUser } from "../services/authService";

vi.mock("../services/authService", () => ({
  loginUser: vi.fn(),
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );
}

async function submitLogin(user) {
  await user.type(
    screen.getByLabelText(/email address/i),
    "client@example.com"
  );

  await user.type(
    screen.getByLabelText(/^password$/i),
    "TestPassword1!"
  );

  await user.click(
    screen.getByRole("button", { name: /^log in$/i })
  );
}

function successfulLogin() {
  loginUser.mockResolvedValueOnce({
    success: true,
    token: "test-only-token",
    user: {
      id: "test-user-id",
      name: "Test Client",
      email: "client@example.com",
      role: "client",
    },
  });
}

describe("Login page", () => {
  beforeEach(() => {
    loginUser.mockReset();
  });

  it("renders the login form", () => {
    renderLogin();

    expect(
      screen.getByRole("heading", { name: /^log in$/i })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/email address/i)
    ).toBeRequired();

    expect(
      screen.getByLabelText(/^password$/i)
    ).toHaveAttribute("type", "password");

    expect(
      screen.getByRole("link", { name: /register/i })
    ).toHaveAttribute("href", "/register");
  });

  it("logs in and displays the user's name and profile link", async () => {
    successfulLogin();

    const user = userEvent.setup();
    renderLogin();
    await submitLogin(user);

    expect(
      await screen.findByRole("heading", {
        name: "Welcome, Test Client",
      })
    ).toBeInTheDocument();

    expect(loginUser).toHaveBeenCalledTimes(1);
    expect(loginUser).toHaveBeenCalledWith({
      email: "client@example.com",
      password: "TestPassword1!",
    });

    expect(screen.getByText("client")).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /view my profile/i })
    ).toHaveAttribute("href", "/profile");

    expect(
      screen.queryByLabelText(/^password$/i)
    ).not.toBeInTheDocument();
  });

  it("shows an error when credentials are rejected", async () => {
    loginUser.mockRejectedValueOnce(
      new Error("Invalid email or password.")
    );

    const user = userEvent.setup();
    renderLogin();
    await submitLogin(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password."
    );

    expect(
      screen.queryByRole("link", { name: /view my profile/i })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /^log in$/i })
    ).toBeEnabled();
  });

  it("logs out and returns to an empty login form", async () => {
    successfulLogin();

    const user = userEvent.setup();
    renderLogin();
    await submitLogin(user);

    const logoutButton = await screen.findByRole("button", {
      name: /log out/i,
    });

    await user.click(logoutButton);

    expect(
      screen.getByRole("heading", { name: /^log in$/i })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/email address/i)
    ).toHaveValue("");

    expect(
      screen.getByLabelText(/^password$/i)
    ).toHaveValue("");

    expect(
      screen.queryByRole("link", { name: /view my profile/i })
    ).not.toBeInTheDocument();
  });
});