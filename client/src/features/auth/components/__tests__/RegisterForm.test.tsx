import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import RegisterForm from "@/features/auth/components/RegisterForm";

// Mock useRegisterMutation hook
vi.mock("../../authApi", () => ({
  useRegisterMutation: vi.fn(() => [
    vi.fn(),
    { isLoading: false, error: null },
  ]),
}));
vi.mock("@/features/auth/authApi", () => ({
  useRegisterMutation: vi.fn(() => [
    vi.fn(() => ({ unwrap: vi.fn().mockResolvedValue(undefined) })),
    { isLoading: false, error: null },
  ]),
}));

// Mock useOnboarding hook
vi.mock("../../../hooks/useOnboarding", () => ({
  getOnboardingCompleted: vi.fn(() => true),
}));
vi.mock("@/hooks/useOnboarding", () => ({
  getOnboardingCompleted: vi.fn(() => true),
}));
vi.mock("@/app/hooks", () => ({
  useAppDispatch: vi.fn(() => vi.fn()),
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("RegisterForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render register form with email field", () => {
    renderWithRouter(<RegisterForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it("should render password and confirm password fields", () => {
    renderWithRouter(<RegisterForm />);

    // Use exact match for password fields
    const passwordInputs = screen.getAllByLabelText(/password/i);
    expect(passwordInputs).toHaveLength(2);
  });

  it("should show validation error for empty email", async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegisterForm />);

    const submitButton = screen.getByRole("button", {
      name: /create account/i,
    });
    await user.click(submitButton);

    // Email has required attribute
    expect(screen.getByLabelText(/email/i)).toBeInvalid();
  });

  it("should update form fields on change", async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegisterForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInputs = screen.getAllByLabelText(/password/i);

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInputs[0], "password123");
    await user.type(passwordInputs[1], "password123");

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInputs[0]).toHaveValue("password123");
    expect(passwordInputs[1]).toHaveValue("password123");
  });

  it("should show password helper text", () => {
    renderWithRouter(<RegisterForm />);

    expect(screen.getByText(/minimum 6 characters/i)).toBeInTheDocument();
  });

  it("should show link to login page", () => {
    renderWithRouter(<RegisterForm />);

    expect(
      screen.getByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it("should show error when passwords do not match", async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegisterForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInputs = screen.getAllByLabelText(/password/i);
    const submitButton = screen.getByRole("button", {
      name: /create account/i,
    });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInputs[0], "password123");
    await user.type(passwordInputs[1], "differentpassword");
    await user.click(submitButton);

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it("should show error when password is too short", async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegisterForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInputs = screen.getAllByLabelText(/password/i);
    const submitButton = screen.getByRole("button", {
      name: /create account/i,
    });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInputs[0], "123");
    await user.type(passwordInputs[1], "123");
    await user.click(submitButton);

    expect(
      screen.getByText(/password must be at least 6 characters/i),
    ).toBeInTheDocument();
  });

  it("should show error for invalid email format", async () => {
    const user = userEvent.setup();
    renderWithRouter(<RegisterForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInputs = screen.getAllByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /create account/i });

    await user.type(emailInput, "invalid-email");
    await user.type(passwordInputs[0], "password123");
    await user.type(passwordInputs[1], "password123");
    await user.click(submitButton);

    expect(screen.getByText(/invalid email format/i)).toBeInTheDocument();
  });
});
