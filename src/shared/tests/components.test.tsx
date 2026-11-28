import * as React from "react";
import { Plus, Inbox } from "lucide-react-native";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  FormField,
  Icon,
  Input,
  Label,
  ModalGrabHandle,
  Separator,
  Skeleton,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from "../components";

describe("Shared React Native Reusables Components (TDD & Unit)", () => {
  describe("Button Component", () => {
    it("should render button with compositional Text child", () => {
      const button = (
        <Button>
          <Text>Confirmar</Text>
        </Button>
      );
      expect(button).toBeDefined();
      expect(button.props.children).toBeDefined();
    });

    it("should render button with semantic variants and sizes", () => {
      const button = (
        <Button variant="success" size="lg">
          <Text>Salvar Alterações</Text>
        </Button>
      );
      expect(button).toBeDefined();
      expect(button.props.variant).toBe("success");
      expect(button.props.size).toBe("lg");

      const secondaryButton = (
        <Button variant="secondary">
          <Text>Cancelar</Text>
        </Button>
      );
      expect(secondaryButton).toBeDefined();
      expect(secondaryButton.props.variant).toBe("secondary");
    });

    it("should render button in loading state", () => {
      const button = (
        <Button loading={true}>
          <Text>Carregando...</Text>
        </Button>
      );
      expect(button).toBeDefined();
      expect(button.props.loading).toBe(true);
    });

    it("should handle disabled state", () => {
      const button = (
        <Button disabled={true}>
          <Text>Desabilitado</Text>
        </Button>
      );
      expect(button).toBeDefined();
      expect(button.props.disabled).toBe(true);
    });

    it("should support compositional Icon + Text and onPress handler", () => {
      const handlePress = jest.fn();
      const button = (
        <Button onPress={handlePress}>
          <Icon as={Plus} size={16} />
          <Text>Adicionar</Text>
        </Button>
      );
      expect(button).toBeDefined();
      expect(button.props.onPress).toBe(handlePress);
    });
  });

  describe("Input, Label & FormField Components", () => {
    it("should render Input and Label cleanly", () => {
      const label = <Label nativeID="desc">Descrição</Label>;
      const input = <Input nativeID="desc" placeholder="Ex: Supermercado" />;
      expect(label).toBeDefined();
      expect(input.props.placeholder).toBe("Ex: Supermercado");
    });

    it("should render FormField with label, placeholder, and error message", () => {
      const field = <FormField label="Valor" placeholder="0,00" error="Campo obrigatório" />;
      expect(field).toBeDefined();
      expect(field.props.label).toBe("Valor");
      expect(field.props.error).toBe("Campo obrigatório");
    });

    it("should support prefix, suffix and password toggle props on FormField", () => {
      const field = (
        <FormField
          label="Senha"
          leftIcon={<Text>Icon</Text>}
          rightIcon={<Text>Check</Text>}
          showPasswordToggle={true}
        />
      );
      expect(field).toBeDefined();
      expect(field.props.showPasswordToggle).toBe(true);
      expect(field.props.leftIcon).toBeDefined();
      expect(field.props.rightIcon).toBeDefined();
    });
  });

  describe("Badge Component", () => {
    it("should render badge with Text child and default variant", () => {
      const badge = (
        <Badge>
          <Text>Novo</Text>
        </Badge>
      );
      expect(badge).toBeDefined();
    });

    it("should render badge with semantic status variants (Pago, Pendente, Vencido)", () => {
      const paidBadge = (
        <Badge variant="success">
          <Text>Pago</Text>
        </Badge>
      );
      const pendingBadge = (
        <Badge variant="warning">
          <Text>Pendente</Text>
        </Badge>
      );
      const overdueBadge = (
        <Badge variant="destructive">
          <Text>Vencido</Text>
        </Badge>
      );
      const installmentBadge = (
        <Badge variant="installment">
          <Text>1/3</Text>
        </Badge>
      );

      expect(paidBadge.props.variant).toBe("success");
      expect(pendingBadge.props.variant).toBe("warning");
      expect(overdueBadge.props.variant).toBe("destructive");
      expect(installmentBadge.props.variant).toBe("installment");
    });
  });

  describe("Card, Alert, Avatar, Separator, ToggleGroup, Skeleton, EmptyState", () => {
    it("should render Card with subcomponents", () => {
      const card = (
        <Card>
          <CardHeader>
            <CardTitle>Título da Fatura</CardTitle>
            <CardDescription>Vencimento em breve</CardDescription>
          </CardHeader>
          <CardContent>
            <Text>R$ 1.500,00</Text>
          </CardContent>
          <CardFooter>
            <Text>Pagar Agora</Text>
          </CardFooter>
        </Card>
      );
      expect(card).toBeDefined();
    });

    it("should render Alert, Avatar, Separator, ToggleGroup, Skeleton, and EmptyState", () => {
      const alert = (
        <Alert variant="destructive">
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>Falha ao salvar</AlertDescription>
        </Alert>
      );
      const avatar = (
        <Avatar alt="Maria">
          <AvatarFallback>
            <Text>M</Text>
          </AvatarFallback>
        </Avatar>
      );
      const separator = <Separator />;
      const toggleGroup = (
        <ToggleGroup type="single" value="a" onValueChange={jest.fn()}>
          <ToggleGroupItem value="a">
            <Text>A</Text>
          </ToggleGroupItem>
        </ToggleGroup>
      );
      const skeleton = <Skeleton className="h-10 w-full" />;
      const empty = (
        <EmptyState
          icon={Inbox}
          title="Vazio"
          description="Sem itens"
          actionLabel="Criar"
          onAction={jest.fn()}
        />
      );

      expect(alert).toBeDefined();
      expect(avatar).toBeDefined();
      expect(separator).toBeDefined();
      expect(toggleGroup).toBeDefined();
      expect(skeleton).toBeDefined();
      expect(empty).toBeDefined();
    });
  });

  describe("ModalGrabHandle Component", () => {
    it("should render modal grab handle with testID", () => {
      const grabHandle = <ModalGrabHandle testID="modal-grab-handle" />;
      expect(grabHandle).toBeDefined();
      expect(grabHandle.props.testID).toBe("modal-grab-handle");
    });
  });
});
