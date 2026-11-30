import * as React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { WarningCircle, PencilSimple, Plus, Trash, Users } from "phosphor-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePeople } from "@/people/hooks/use-people";
import { Person } from "@/people/types/people.types";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";
import { EmptyState } from "@/shared/components/EmptyState";
import { HeaderSettingsMenu } from "@/shared/components/HeaderSettingsMenu";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Icon } from "@/shared/components/ui/icon";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Text } from "@/shared/components/ui/text";
import { THEME } from "@/shared/constants/colors";
import { useTheme } from "@/shared/hooks/useTheme";
import { showToast } from "@/shared/utils/toast";

export default function PeopleScreen() {
  const insets = useSafeAreaInsets();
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
      {/* Header */}
      <View
        className="border-b border-border bg-card px-6 pb-4"
        style={{ paddingTop: Math.max(insets.top, 16) }}
      >
        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1 pr-2">
            <View className="flex-row items-center gap-2">
              <Text variant="h2">Pessoas</Text>
              <Badge variant="secondary">
                <Text>{String(people.length)}</Text>
              </Badge>
            </View>
            <Text variant="muted" className="mt-0.5 text-sm" numberOfLines={1}>
              Perfis para dividir compras e faturas
            </Text>
          </View>

          <View className="shrink-0 flex-row items-center gap-2">
            <Button size="sm" onPress={handleOpenCreate}>
              <Icon as={Plus} size={16} />
              <Text>Nova</Text>
            </Button>
            <HeaderSettingsMenu testID="people-header-settings" />
          </View>
        </View>
      </View>

      {/* Error state banner */}
      {error ? (
        <Alert variant="destructive" icon={WarningCircle} className="m-4 items-center">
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
        <View className="flex-1 gap-3 p-4">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </View>
      ) : (
        <FlatList
          data={people}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            padding: 16,
            gap: 12,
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
            <Card animated className="flex-row items-center justify-between p-4">
              <View className="min-w-0 flex-1 flex-row items-center gap-3.5 pr-2">
                <Avatar alt={item.name} className="h-12 w-12 shrink-0 border-border">
                  <AvatarFallback style={{ backgroundColor: item.color }}>
                    <Text className="font-heading text-lg text-white">
                      {(item.name[0] || "P").toUpperCase()}
                    </Text>
                  </AvatarFallback>
                </Avatar>

                <View className="min-w-0 flex-1">
                  <Text
                    className="font-sans-bold text-base text-foreground"
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                  >
                    {item.name}
                  </Text>
                  <View className="mt-0.5 flex-row items-center gap-1.5">
                    <View
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <Text numberOfLines={1} variant="muted" className="font-sans-medium text-xs">
                      {item.color.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="shrink-0 flex-row items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="icon"
                  onPress={() => handleOpenEdit(item)}
                  className="h-9 w-9 bg-background/70"
                  accessibilityLabel="Editar pessoa"
                >
                  <Icon as={PencilSimple} size={16} className="text-primary" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onPress={() => handleDelete(item)}
                  className="h-9 w-9 bg-destructive/10"
                  accessibilityLabel="Excluir pessoa"
                >
                  <Icon as={Trash} size={16} className="text-destructive" />
                </Button>
              </View>
            </Card>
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
    </View>
  );
}
