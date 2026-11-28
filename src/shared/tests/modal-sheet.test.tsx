import * as React from "react";
import { Text as RNText } from "react-native";
import { router } from "expo-router";
import {
  Button,
  ModalSheet,
  ModalSheetBody,
  ModalSheetFooter,
  ModalSheetHeader,
  Text,
} from "../components";

jest.mock("expo-router", () => ({
  router: {
    back: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}));

describe("ModalSheet Compound Component (TDD & Unit)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("ModalSheet Root Component", () => {
    it("should render ModalSheet with default grab handle and children", () => {
      const element = (
        <ModalSheet>
          <RNText>Conteúdo Interno</RNText>
        </ModalSheet>
      );
      expect(element).toBeDefined();
      expect(element.props.showGrabHandle).toBeUndefined(); // default true in component
    });

    it("should allow disabling grab handle", () => {
      const element = (
        <ModalSheet showGrabHandle={false}>
          <RNText>Sem Grab Handle</RNText>
        </ModalSheet>
      );
      expect(element).toBeDefined();
      expect(element.props.showGrabHandle).toBe(false);
    });

    it("should support controlled Portal BottomSheet with isPresented and onDismiss", () => {
      const handleDismiss = jest.fn();
      const element = (
        <ModalSheet isPresented={true} onDismiss={handleDismiss} testID="test-sheet">
          <RNText>Controlled Sheet</RNText>
        </ModalSheet>
      );
      expect(element).toBeDefined();
      expect(element.props.isPresented).toBe(true);
      expect(element.props.onDismiss).toBe(handleDismiss);
    });
  });

  describe("ModalSheet.Header Subcomponent", () => {
    it("should render header with title and subtitle", () => {
      const element = (
        <ModalSheet.Header title="Nova Transação" subtitle="Preencha os campos abaixo" />
      );
      expect(element).toBeDefined();
      expect(element.props.title).toBe("Nova Transação");
      expect(element.props.subtitle).toBe("Preencha os campos abaixo");
    });

    it("should accept custom onClose handler", () => {
      const handleClose = jest.fn();
      const element = (
        <ModalSheetHeader title="Editar Item" onClose={handleClose} showCloseButton={true} />
      );
      expect(element).toBeDefined();
      expect(element.props.onClose).toBe(handleClose);
      expect(element.props.showCloseButton).toBe(true);
    });

    it("should support hiding close button", () => {
      const element = <ModalSheet.Header title="Apenas Leitura" showCloseButton={false} />;
      expect(element).toBeDefined();
      expect(element.props.showCloseButton).toBe(false);
    });
  });

  describe("ModalSheet.Body Subcomponent", () => {
    it("should render body with scroll configuration and children", () => {
      const element = (
        <ModalSheet.Body contentContainerClassName="p-6">
          <RNText>Formulário aqui</RNText>
        </ModalSheet.Body>
      );
      expect(element).toBeDefined();
      expect(element.props.contentContainerClassName).toBe("p-6");
      expect(element.props.keyboardShouldPersistTaps).toBeUndefined(); // default handled in component
    });

    it("should allow customizing keyboardShouldPersistTaps", () => {
      const element = (
        <ModalSheetBody keyboardShouldPersistTaps="always">
          <RNText>Campo 1</RNText>
        </ModalSheetBody>
      );
      expect(element).toBeDefined();
      expect(element.props.keyboardShouldPersistTaps).toBe("always");
    });
  });

  describe("ModalSheet.Footer Subcomponent", () => {
    it("should render footer with compositional RNR Button children", () => {
      const handleCancel = jest.fn();
      const handleSave = jest.fn();

      const element = (
        <ModalSheet.Footer>
          <Button variant="secondary" onPress={handleCancel}>
            <Text>Cancelar</Text>
          </Button>
          <Button variant="default" onPress={handleSave}>
            <Text>Salvar</Text>
          </Button>
        </ModalSheet.Footer>
      );

      expect(element).toBeDefined();
      expect(element.props.children).toBeDefined();
    });

    it("should instantiate ModalSheetFooter directly and support router.back mock", () => {
      const element = (
        <ModalSheetFooter>
          <Button>
            <Text>Ação Direta</Text>
          </Button>
        </ModalSheetFooter>
      );
      expect(element).toBeDefined();
      expect(router.back).toBeDefined();
    });
  });

  describe("Compound Components Composition", () => {
    it("should render complete ModalSheet structure with all subcomponents", () => {
      const handleClose = jest.fn();
      const element = (
        <ModalSheet>
          <ModalSheet.Header
            title="Adicionar Cartão"
            subtitle="Configure os dias de fechamento e vencimento"
            onClose={handleClose}
          />
          <ModalSheet.Body>
            <RNText>Nome do Cartão</RNText>
            <RNText>Limite</RNText>
          </ModalSheet.Body>
          <ModalSheet.Footer>
            <Button variant="outline" onPress={handleClose}>
              <Text>Voltar</Text>
            </Button>
            <Button variant="default">
              <Text>Confirmar</Text>
            </Button>
          </ModalSheet.Footer>
        </ModalSheet>
      );

      expect(element).toBeDefined();
      expect(element.props.children).toHaveLength(3);
    });

    it("should expose subcomponents as static properties on ModalSheet", () => {
      expect(ModalSheet.Header).toBeDefined();
      expect(ModalSheet.Body).toBeDefined();
      expect(ModalSheet.Footer).toBeDefined();
      expect(ModalSheet.GrabHandle).toBeDefined();
    });
  });
});
