"use client";

import { useState, type RefObject } from "react";
import { Search } from "lucide-react";
import { AppInput } from "./app-input";
import { AppButton } from "./app-button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function AppSearchDialog({
  onOpenChange,
  onSearch,
  returnFocusRef,
  open,
}: {
  onOpenChange: (open: boolean) => void;
  onSearch: (query: string) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
  open: boolean;
}) {
  const [query, setQuery] = useState("");
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        finalFocus={returnFocusRef}
        className="top-16! translate-y-0! rounded-lg border-border bg-card sm:top-20!"
      >
        <DialogTitle>Search applications</DialogTitle>
        <DialogDescription>
          Find applications by company, role, location, tag, or note.
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const search = query.trim();
            if (!search) return;
            onSearch(search);
            onOpenChange(false);
            setQuery("");
          }}
        >
          <AppInput
            autoFocus
            aria-label="Search applications"
            leading={<Search />}
            maxLength={200}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Company, role, or note"
            value={query}
          />
          <AppButton disabled={!query.trim()} type="submit">
            Search
          </AppButton>
        </form>
      </DialogContent>
    </Dialog>
  );
}
