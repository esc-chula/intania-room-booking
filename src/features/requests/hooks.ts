"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { cancelRequest, fetchRequest, fetchRequests } from "./lib/requests-api";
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

/** One request. The data is null when it does not exist. */
export function useRequest(id: string) {
  return useQuery({
    queryKey: ["requests", "detail", id],
    queryFn: async () => {
      try {
        return await fetchRequest(id);
      } catch (error) {
        console.error("Request details failed to load", error);
        throw error;
      }
    },
  });
}

export function useCancelRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelRequest,
    onError: (error) => console.error("Request was not cancelled", error),
    // The details, the list and its counts all show the status.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requests"] }),
  });
}
