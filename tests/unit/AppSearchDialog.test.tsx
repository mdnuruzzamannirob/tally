import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppSearchDialog } from "@/components/app-ui/app-search-dialog";

describe("application search dialog", () => {
  it("submits a trimmed search and closes", () => {
    const onSearch = vi.fn();
    const onOpenChange = vi.fn();
    render(<AppSearchDialog open onSearch={onSearch} onOpenChange={onOpenChange} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search applications" }), {
      target: { value: "  Acme & Co  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("Acme & Co");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not submit an empty query", () => {
    const onSearch = vi.fn();
    render(<AppSearchDialog open onSearch={onSearch} onOpenChange={vi.fn()} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search applications" }), {
      target: { value: "   " },
    });
    expect(screen.getByRole("button", { name: "Search" })).toBeDisabled();
    expect(onSearch).not.toHaveBeenCalled();
  });
});
