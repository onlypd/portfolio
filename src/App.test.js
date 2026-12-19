import { render, screen, fireEvent, act } from "@testing-library/react";
import App from "./App";
import { ThemeProvider } from "./context/ThemeContext";

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function renderPortfolio() {
  return render(
    <ThemeProvider>
      <App />
    </ThemeProvider>,
  );
}

test("navigation and theme switching work without motion controls", () => {
  renderPortfolio();
  expect(screen.getByRole("link", { name: "View projects" })).toHaveAttribute(
    "href",
    "#projects",
  );
  expect(document.querySelectorAll("#projects article")).toHaveLength(3);
  expect(
    screen.queryByRole("button", { name: /play|pause/i }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Change color theme"));
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
});

test("the fallback robot animates on load and cleans up on unmount", () => {
  jest.useFakeTimers();
  const { container, unmount } = renderPortfolio();
  const sprite = container.querySelector(".companion .sprite");
  expect(sprite).toBeVisible();
  act(() => jest.advanceTimersByTime(120));
  const initial = sprite.style.backgroundPosition;
  expect(initial).toBeTruthy();
  act(() => jest.advanceTimersByTime(400));
  expect(sprite.style.backgroundPosition).not.toBe(initial);
  unmount();
  expect(jest.getTimerCount()).toBe(0);
});

test("mobile navigation closes when a section is selected", () => {
  renderPortfolio();
  const menu = screen.getByLabelText("Navigation");
  fireEvent.click(menu);
  expect(menu).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(screen.getByRole("link", { name: "Skills" }));
  expect(menu).toHaveAttribute("aria-expanded", "false");
});
