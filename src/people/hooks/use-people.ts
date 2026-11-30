import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/auth/hooks/use-auth";
import { queryKeys } from "@/shared/lib/query-keys";
import { peopleApiService } from "../services/people-api.service";
import { CreatePersonData, Person, UpdatePersonData } from "../types/people.types";

const EMPTY_PEOPLE: Person[] = [];

export function usePeople() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const peopleQuery = useQuery({
    queryKey: queryKeys.people.list(),
    queryFn: ({ signal }) => peopleApiService.list(signal),
    enabled: Boolean(token),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreatePersonData) => peopleApiService.create(data),
    onSuccess: async (created) => {
      queryClient.setQueryData<Person[]>(queryKeys.people.list(), (prev = []) => [
        ...prev,
        created,
      ]);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.people.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePersonData }) =>
      peopleApiService.update(id, data),
    onSuccess: async (updated, { id }) => {
      queryClient.setQueryData<Person[]>(queryKeys.people.list(), (prev = []) =>
        prev.map((p) => (p.id === id ? updated : p)),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.people.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => peopleApiService.delete(id),
    onSuccess: async (_result, id) => {
      queryClient.setQueryData<Person[]>(queryKeys.people.list(), (prev = []) =>
        prev.filter((p) => p.id !== id),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.people.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const fetchPeople = React.useCallback(async () => {
    if (!token) return;
    await peopleQuery.refetch();
  }, [token, peopleQuery.refetch]);

  const createPerson = React.useCallback(
    (data: CreatePersonData): Promise<Person> => createMutation.mutateAsync(data),
    [createMutation.mutateAsync],
  );

  const updatePerson = React.useCallback(
    (id: string, data: UpdatePersonData): Promise<Person> =>
      updateMutation.mutateAsync({ id, data }),
    [updateMutation.mutateAsync],
  );

  const deletePerson = React.useCallback(
    (id: string): Promise<void> => deleteMutation.mutateAsync(id),
    [deleteMutation.mutateAsync],
  );

  return {
    people: peopleQuery.data ?? EMPTY_PEOPLE,
    isLoading: peopleQuery.isLoading,
    isRefetching: peopleQuery.isRefetching,
    error: peopleQuery.error ? peopleQuery.error.message : null,
    fetchPeople,
    createPerson,
    updatePerson,
    deletePerson,
  };
}
