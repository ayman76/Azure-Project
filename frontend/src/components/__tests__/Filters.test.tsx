import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Filters, { ALL_VALUE } from "../Filters";

describe("Filters", () => {
  it("calls onChange with the field key and selected value", () => {
    const onChange = vi.fn();
    render(
      <Filters
        fields={[
          {
            key: "team",
            label: "Team",
            options: [
              { value: "t1", label: "Team A" },
              { value: "t2", label: "Team B" }
            ]
          }
        ]}
        values={{}}
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByLabelText("Team"), { target: { value: "t2" } });
    expect(onChange).toHaveBeenCalledWith("team", "t2");
  });

  it("defaults the select to the all-values option", () => {
    render(
      <Filters
        fields={[{ key: "team", label: "Team", options: [{ value: "t1", label: "Team A" }] }]}
        values={{}}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByLabelText("Team")).toHaveValue(ALL_VALUE);
  });
});
