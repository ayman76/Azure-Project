import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import RefreshButton from "../RefreshButton";

describe("RefreshButton", () => {
  it("calls onRefresh when clicked", () => {
    const onRefresh = vi.fn();
    render(<RefreshButton onRefresh={onRefresh} refreshing={false} lastUpdated={null} />);
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("shows a loading state and disables the button while refreshing", () => {
    render(<RefreshButton onRefresh={vi.fn()} refreshing={true} lastUpdated={null} />);
    const button = screen.getByRole("button", { name: "Refreshing…" });
    expect(button).toBeDisabled();
  });

  it("displays the last-updated timestamp when provided", () => {
    render(<RefreshButton onRefresh={vi.fn()} refreshing={false} lastUpdated="2026-08-12T10:00:00Z" />);
    expect(screen.getByText(/Last Updated:/)).toBeInTheDocument();
  });
});
