import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import Register from "./Register";
import { registerUser } from "../services/authService";

vi.mock("../services/authService", () => ({
  registerUser: vi.fn(),
}));

function renderRegister() {
  return render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );
}

async function fillForm(user, password = "TestPassword1!") {
  await user.type(screen.getByLabelText(/full name/i), "Test Client");
  await user.type(
    screen.getByLabelText(/email address/i),
    "client@example.com"
  );
  await user.type(screen.getByLabelText(/^password$/i), password);
}

describe("Registration page", () => {
  beforeEach(() => {
    registerUser.mockReset();
  });

  it("renders the form with client and freelancer account options", () => {
    renderRegister();

    expect(
      screen.getByRole("heading", { name: /create an account/i })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/full name/i)).toBeRequired();
    expect(screen.getByLabelText(/email address/i)).toBeRequired();
    expect(screen.getByLabelText(/^password$/i)).toBeRequired();

    const options = screen.getAllByRole("option");
    expect(options.map((option) => option.value)).toEqual([
      "client",
      "freelancer",
    ]);
  });

  it("submits the selected role and shows registration success", async () => {
    registerUser.mockResolvedValueOnce({
      success: true,
      message: "User registered successfully.",
    });

    const user = userEvent.setup();
    renderRegister();

    await fillForm(user);
    await user.selectOptions(
      screen.getByLabelText(/account type/i),
      "freelancer"
    );
    await user.click(
      screen.getByRole("button", { name: /^create account$/i })
    );

    expect(
      await screen.findByRole("heading", { name: /account created/i })
    ).toBeInTheDocument();

    expect(registerUser).toHaveBeenCalledTimes(1);
    expect(registerUser).toHaveBeenCalledWith({
      name: "Test Client",
      email: "client@example.com",
      password: "TestPassword1!",
      role: "freelancer",
    });

    expect(
      screen.getByRole("link", { name: /go to login/i })
    ).toHaveAttribute("href", "/login");
  });

  it("shows a duplicate-email error without showing success", async () => {
    registerUser.mockRejectedValueOnce(
      new Error("An account with this email already exists.")
    );

    const user = userEvent.setup();
    renderRegister();

    await fillForm(user);
    await user.click(
      screen.getByRole("button", { name: /^create account$/i })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "An account with this email already exists."
    );

    expect(
      screen.queryByRole("heading", { name: /account created/i })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /^create account$/i })
    ).toBeEnabled();
  });

  it("displays field-validation messages returned by the backend", async () => {
    const error = new Error("Validation failed.");
    error.errors = [
      {
        field: "password",
        message: "Password must contain at least one uppercase letter.",
      },
      {
        field: "password",
        message: "Password must contain at least one special character.",
      },
    ];

    registerUser.mockRejectedValueOnce(error);

    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, "abcdefgh1");
    await user.click(
      screen.getByRole("button", { name: /^create account$/i })
    );

    const alert = await screen.findByRole("alert");

    expect(alert).toHaveTextContent(
      "Password must contain at least one uppercase letter."
    );
    expect(alert).toHaveTextContent(
      "Password must contain at least one special character."
    );

    expect(
      screen.queryByRole("heading", { name: /account created/i })
    ).not.toBeInTheDocument();
  });
});