import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/auth/hooks/use-auth";
import { queryKeys } from "@/shared/lib/query-keys";
import { creditCardsApiService } from "../services/credit-cards-api.service";
import {
  CreditCard,
  CreateCreditCardData,
  UpdateCreditCardData,
} from "../types/credit-cards.types";

const EMPTY_CARDS: CreditCard[] = [];

export function useCreditCards() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const cardsQuery = useQuery({
    queryKey: queryKeys.creditCards.list(),
    queryFn: ({ signal }) => creditCardsApiService.list(signal),
    enabled: Boolean(token),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateCreditCardData) => creditCardsApiService.create(data),
    onSuccess: async (created) => {
      queryClient.setQueryData<CreditCard[]>(queryKeys.creditCards.list(), (prev = []) => [
        ...prev,
        created,
      ]);
      await queryClient.invalidateQueries({ queryKey: queryKeys.creditCards.all });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCreditCardData }) =>
      creditCardsApiService.update(id, data),
    onSuccess: async (updated, { id }) => {
      queryClient.setQueryData<CreditCard[]>(queryKeys.creditCards.list(), (prev = []) =>
        prev.map((c) => (c.id === id ? updated : c)),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.creditCards.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => creditCardsApiService.delete(id),
    onSuccess: async (_result, id) => {
      queryClient.setQueryData<CreditCard[]>(queryKeys.creditCards.list(), (prev = []) =>
        prev.filter((c) => c.id !== id),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.creditCards.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.purchases.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ]);
    },
  });

  const fetchCards = React.useCallback(async () => {
    if (!token) return;
    await cardsQuery.refetch();
  }, [token, cardsQuery.refetch]);

  const createCard = React.useCallback(
    (data: CreateCreditCardData): Promise<CreditCard> => createMutation.mutateAsync(data),
    [createMutation.mutateAsync],
  );

  const updateCard = React.useCallback(
    (id: string, data: UpdateCreditCardData): Promise<CreditCard> =>
      updateMutation.mutateAsync({ id, data }),
    [updateMutation.mutateAsync],
  );

  const deleteCard = React.useCallback(
    (id: string): Promise<void> => deleteMutation.mutateAsync(id),
    [deleteMutation.mutateAsync],
  );

  return {
    cards: cardsQuery.data ?? EMPTY_CARDS,
    isLoading: cardsQuery.isLoading,
    isRefetching: cardsQuery.isRefetching,
    error: cardsQuery.error ? cardsQuery.error.message : null,
    fetchCards,
    createCard,
    updateCard,
    deleteCard,
  };
}
