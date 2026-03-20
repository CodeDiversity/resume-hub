import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import LoginForm from "@/features/auth/components/LoginForm";

// Mock useLoginMutation hook
vi.mock("../../authApi", () => ({
  useLoginMutation: vi.fn(() => [vi.fn(), { isLoading: false, error: null }]),
}));
vi.mock("@/features/auth/authApi", () => ({
  useLoginMutation: vi.fn(() => [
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

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render login form with email and password fields", () => {
    renderWithRouter(<LoginForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it("should show validation error for empty email", async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm />);

    const submitButton = screen.getByRole("button", { name: /sign in/i });
    await user.click(submitButton);

    // Email has required attribute, form should not submit
    expect(screen.getByLabelText(/email/i)).toBeInvalid();
  });

  it("should update email and password fields on change", async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInput).toHaveValue("password123");
  });

  it("should show link to register page", () => {
    renderWithRouter(<LoginForm />);

    expect(
      screen.getByRole("button", { name: /sign up/i }),
    ).toBeInTheDocument();
  });

  it("should show error for invalid email format", async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    await user.type(emailInput, "invalid-email");
    await user.type(passwordInput, "password123");
    await user.click(submitButton);

    expect(screen.getByText(/invalid email format/i)).toBeInTheDocument();
  });
});
