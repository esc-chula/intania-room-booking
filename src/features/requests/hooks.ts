"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchRequests } from "./lib/requests-api";
import type { RequestQuery } from "./lib/requests";

export function useRequests(query: RequestQuery) {
  return useQuery({
    queryKey: ["requests", "list", query],
    queryFn: async () => {
      try {
        return await fetchRequests(query);
      } catch (error) {
        // The browser console is the only place a person's failed call can be read.
        console.error("Request history failed to load", error);
        throw error;
      }
    },
    // Keeps the list on screen while the next page or filter loads.
    placeholderData: keepPreviousData,
  });
}
