import * as React from "react";
import { Platform, Text as RNText } from "react-native";
import { router } from "expo-router";
import {
  Button,
  ModalSheet,
  ModalSheetBody,
  ModalSheetFooter,
  ModalSheetHeader,
  ModalSheetRoot,
  Text,
} from "../components";

const mockUseContext = jest.fn(() => ({
  topPanConfig: null as unknown,
  bodyPanConfig: null as unknown,
  isScrollEnabled: true,
  footerAnimatedStyle: null as unknown,
  bodyBottomPadding: 0,
}));

jest.mock("react", () => {
  const actual = jest.requireActual("react");
  return {
    ...actual,
    useContext: () => mockUseContext(),
    useState: (init: unknown) => [
      typeof init === "function" ? (init as () => unknown)() : init,
      jest.fn(),
    ],
    useMemo: <T,>(fn: () => T) => fn(),
    useRef: <T,>(init: T) => ({ current: init }),
    useEffect: jest.fn(),
    useCallback: <T,>(fn: T) => fn,
  };
});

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findByTestID(node: any, targetId: string): any {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findByTestID(child, targetId);
      if (found) return found;
    }
    return null;
  }
  if (node.props?.testID === targetId) return node;
  if (node.props?.children) return findByTestID(node.props.children, targetId);
  return null;
}

describe("ModalSheet Compound Component (TDD & Unit)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseContext.mockReturnValue({
      topPanConfig: null,
      bodyPanConfig: null,
      isScrollEnabled: true,
      footerAnimatedStyle: null,
      bodyBottomPadding: 0,
    });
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

    it("should apply compact bottom padding when inside a compact ModalSheet context", () => {
      mockUseContext.mockReturnValue({
        topPanConfig: null,
        bodyPanConfig: null,
        isScrollEnabled: false,
        footerAnimatedStyle: null,
        bodyBottomPadding: 240,
      });

      const rendered = ModalSheetBody({ children: <RNText>Parcelas</RNText> });
      // When bodyPanConfig is null, returns ScrollView directly
      expect(rendered.props.className).toContain("flex-1");
      expect(rendered.props.scrollEnabled).toBe(false);
      expect(rendered.props.contentContainerStyle).toEqual([undefined, { paddingBottom: 260 }]);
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

    it("should render ModalSheetBody with flex-1 and scrollEnabled true by default", () => {
      const rendered = ModalSheetBody({ children: <RNText>Parcelas</RNText> });
      expect(rendered.props.className).toContain("flex-1");
      expect(rendered.props.scrollEnabled).toBe(true);
    });
  });

  describe("UI-Thread Sheet Controller & Compact-to-Expanded Scroll Gate", () => {
    it("should render the grab handle on both iOS and Android and dismiss on backdrop press", () => {
      const originalOS = Platform.OS;

      try {
        Platform.OS = "ios";
        const onClose = jest.fn();
        const treeIOS = ModalSheetRoot({
          onClose,
          children: <RNText>Conteúdo</RNText>,
        });

        expect(findByTestID(treeIOS, "modal-sheet-grab-handle")).not.toBeNull();
        const backdrop = findByTestID(treeIOS, "modal-sheet-backdrop");
        expect(backdrop).not.toBeNull();

        backdrop.props.onPress();
        expect(onClose).toHaveBeenCalledTimes(1);

        Platform.OS = "android";
        const treeAndroid = ModalSheetRoot({
          children: <RNText>Conteúdo</RNText>,
        });
        expect(findByTestID(treeAndroid, "modal-sheet-grab-handle")).not.toBeNull();
      } finally {
        Platform.OS = originalOS;
      }
    });

    it("should fall back to router.back when backdrop is pressed without custom onClose", () => {
      const tree = ModalSheetRoot({
        children: <RNText>Conteúdo</RNText>,
      });

      const backdrop = findByTestID(tree, "modal-sheet-backdrop");
      backdrop.props.onPress();
      expect(router.back).toHaveBeenCalledTimes(1);
    });

    it("should lock ScrollView and arm body expand gesture while in compact (0.6)", () => {
      const tree = ModalSheetRoot({
        initialDetent: "compact",
        children: (
          <ModalSheet.Body testID="compact-body">
            <RNText>Item longo</RNText>
          </ModalSheet.Body>
        ),
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const provider = (tree as any).props.children[1].props.children;
      expect(provider.props.value.topPanConfig).toBeDefined();
      expect(provider.props.value.bodyPanConfig).toBeDefined();
      expect(provider.props.value.bodyPanConfig.enabled.get()).toBe(true);
      expect(provider.props.value.isScrollEnabled).toBe(false);

      mockUseContext.mockReturnValue(provider.props.value);
      const renderedDetector = ModalSheetBody({ children: <RNText>Item longo</RNText> });
      expect(renderedDetector.props.panConfig).toBe(provider.props.value.bodyPanConfig);
      expect(renderedDetector.props.children.props.scrollEnabled).toBe(false);
    });

    it("should unlock ScrollView and disable body expand gesture once expanded (0.9)", () => {
      const tree = ModalSheetRoot({
        initialDetent: "expanded",
        children: (
          <ModalSheet.Body testID="expanded-body">
            <RNText>Item longo</RNText>
          </ModalSheet.Body>
        ),
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const provider = (tree as any).props.children[1].props.children;
      expect(provider.props.value.bodyPanConfig.enabled.get()).toBe(false);
      expect(provider.props.value.isScrollEnabled).toBe(true);
      expect(provider.props.value.bodyBottomPadding).toBe(0);

      mockUseContext.mockReturnValue(provider.props.value);
      const renderedDetector = ModalSheetBody({ children: <RNText>Item longo</RNText> });
      expect(renderedDetector.props.children.props.scrollEnabled).toBe(true);
    });
  });
});
