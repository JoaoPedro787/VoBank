import * as React from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { PencilSimple, Trash, Users, WarningCircle } from "phosphor-react-native";
import { usePeople } from "@/people/hooks/use-people";
import { Person } from "@/people/types/people.types";
import { AnimatedScaleFade } from "@/shared/components/AnimatedScaleFade";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";
import { EmptyState } from "@/shared/components/EmptyState";
import { FloatingActionButton } from "@/shared/components/FloatingActionButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Icon } from "@/shared/components/ui/icon";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { showToast } from "@/shared/utils/toast";

export default function PeopleScreen() {
  const { isDark } = useTheme();
  const theme = THEME[isDark ? "dark" : "light"];
  const { people, isLoading, error, fetchPeople, deletePerson } = usePeople();
  const [personToDelete, setPersonToDelete] = React.useState<Person | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchPeople();
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchPeople]);

  const handleOpenCreate = () => {
    router.push("/(modals)/person");
  };

  const handleOpenEdit = (person: Person) => {
    router.push({
      pathname: "/(modals)/person",
      params: { id: person.id },
    });
  };

  const handleDelete = (person: Person) => {
    setPersonToDelete(person);
  };

  const handleConfirmDelete = async () => {
    if (!personToDelete) return;
    try {
      setIsDeleting(true);
      await deletePerson(personToDelete.id);
      showToast.success("Pessoa excluída com sucesso!");
      setPersonToDelete(null);
    } catch (err: unknown) {
      showToast.error("Erro ao excluir pessoa", err instanceof Error ? err.message : undefined);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header Leve */}
      <ScreenHeader
        title="Pessoas"
        count={people.length}
        subtitle="Perfis para dividir compras e faturas"
        settingsTestID="people-header-settings"
      />

      {/* Error state banner */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="mx-5 my-2 items-center">
          <View className="flex-row items-center justify-between gap-2">
            <AlertDescription className="flex-1 font-sans-medium">{error}</AlertDescription>
            <Button variant="ghost" size="sm" onPress={fetchPeople}>
              <Text className="text-xs text-destructive">Tentar de novo</Text>
            </Button>
          </View>
        </Alert>
      ) : null}

      {/* List */}
      {isLoading && people.length === 0 ? (
        <View className="flex-1 gap-3 px-5 pt-2">
          <Skeleton className="h-18 w-full rounded-2xl" />
          <Skeleton className="h-18 w-full rounded-2xl" />
          <Skeleton className="h-18 w-full rounded-2xl" />
        </View>
      ) : (
        <FlatList
          data={people}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 96,
            gap: 10,
            flexGrow: people.length === 0 ? 1 : undefined,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={Users}
              title="Nenhuma pessoa cadastrada"
              description="Cadastre amigos, familiares ou pessoas com quem você divide despesas no cartão."
              actionLabel="Adicionar Primeira Pessoa"
              onAction={handleOpenCreate}
            />
          }
          renderItem={({ item }) => (
            <AnimatedScaleFade duration={180}>
              <View className="flex-row items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5">
                <View className="min-w-0 flex-1 flex-row items-center gap-3.5 pr-2">
                  <Avatar alt={item.name} className="h-11 w-11 shrink-0 border-0">
                    <AvatarFallback style={{ backgroundColor: item.color }}>
                      <Text className="font-heading text-base text-white">
                        {(item.name[0] || "P").toUpperCase()}
                      </Text>
                    </AvatarFallback>
                  </Avatar>

                  <View className="min-w-0 flex-1">
                    <Text className="font-sans-bold text-[15px] text-foreground" numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                </View>

                <View className="shrink-0 flex-row items-center gap-1.5">
                  <Pressable
                    onPress={() => handleOpenEdit(item)}
                    accessibilityRole="button"
                    accessibilityLabel="Editar pessoa"
                    className="h-10 w-10 items-center justify-center rounded-full bg-secondary active:scale-95 active:opacity-80"
                  >
                    <Icon as={PencilSimple} size={16} className="text-foreground" />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(item)}
                    accessibilityRole="button"
                    accessibilityLabel="Excluir pessoa"
                    className="h-10 w-10 items-center justify-center rounded-full bg-destructive/10 active:scale-95 active:opacity-80"
                  >
                    <Icon as={Trash} size={16} className="text-destructive" />
                  </Pressable>
                </View>
              </View>
            </AnimatedScaleFade>
          )}
        />
      )}

      <DeleteConfirmationDialog
        isOpen={!!personToDelete}
        onClose={() => setPersonToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Excluir Pessoa"
        itemName={personToDelete?.name}
        description={`Tem certeza que deseja remover ${personToDelete?.name ?? ""}? Esta ação não pode ser desfeita e removerá os vínculos associados.`}
        confirmLabel="Excluir"
      />

      <FloatingActionButton
        label="Pessoa"
        accessibilityLabel="Nova Pessoa"
        testID="people-fab-new"
        onPress={handleOpenCreate}
      />
    </View>
  );
}
