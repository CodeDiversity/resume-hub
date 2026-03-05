import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import * as matchers from "vitest-axe/matchers";

expect.extend(matchers);
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";

import NavigationBar from "@/components/navigation/NavigationBar";
import authReducer from "@/features/auth/authSlice";
import { semanticTheme } from "@/theme";

const createStore = () =>
  configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: {
          id: "user-1",
          email: "user@example.com",
          firstName: "Test",
          lastName: "User",
        },
        token: "token-1",
        isLoading: false,
        error: null,
      },
    },
  });

const mockMatchMedia = (mobile: boolean) => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("max-width") ? mobile : !mobile,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

const renderNavigationBar = ({ route = "/dashboard", mobile = false } = {}) => {
  const store = createStore();
  mockMatchMedia(mobile);

  return render(
    <Provider store={store}>
      <ThemeProvider theme={semanticTheme}>
        <MemoryRouter initialEntries={[route]}>
          <NavigationBar />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
};

describe("NavigationBar accessibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("has no axe violations for the desktop authenticated shell", async () => {
    const { container } = renderNavigationBar({
      route: "/dashboard",
      mobile: false,
    });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations for the mobile drawer state aligned with visual parity", async () => {
    const user = userEvent.setup();
    const { container } = renderNavigationBar({
      route: "/skills",
      mobile: true,
    });

    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Overview" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Prepare" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Build" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Profile" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skills" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByTestId("mobile-nav-indicator-/skills"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mobile-utility-footer")).toHaveTextContent(
      "Signed in",
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("renders grouped drawer sections with accessible headings and utility footer", async () => {
    const user = userEvent.setup();
    renderNavigationBar({ route: "/jobs", mobile: true });

    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );

    expect(
      screen.getByRole("heading", { name: "Overview" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Prepare" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Build" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Profile" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("mobile-utility-footer")).toBeInTheDocument();
  });

  it("keeps grouped controls keyboard-focusable and closes drawer on selection", async () => {
    const user = userEvent.setup();
    renderNavigationBar({ route: "/dashboard", mobile: true });

    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    const buildResumeButton = screen.getByRole("button", {
      name: "Build Resume",
    });

    expect(buildResumeButton).toHaveClass("nav-focus-visible");

    await user.click(buildResumeButton);

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Build Resume" })).toBeNull();
    });
  });
});
