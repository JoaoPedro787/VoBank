import * as React from "react";
import { ConfirmationDialog } from "../components/ConfirmationDialog";

describe("ConfirmationDialog (Unit & TDD)", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const findAllButtons = (node: any, acc: any[] = []): any[] => {
    if (!node || typeof node !== "object") return acc;
    if (Array.isArray(node)) {
      for (const child of node) findAllButtons(child, acc);
      return acc;
    }
    if (node.props?.label !== undefined || node.props?.testID) {
      acc.push(node);
    }
    if (node.props?.children) {
      findAllButtons(node.props.children, acc);
    }
    return acc;
  };

  it("should return null when isOpen is false", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    const element = (
      <ConfirmationDialog
        isOpen={false}
        title="Confirmar pagamento"
        onClose={handleClose}
        onConfirm={handleConfirm}
      />
    );

    expect(element.type(element.props)).toBeNull();
  });

  it("should render iOS Alert with title, description, labels and callbacks when isOpen is true", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    const element = (
      <ConfirmationDialog
        isOpen={true}
        title="Confirmar pagamento"
        description='Deseja marcar "Mercado" como paga?'
        confirmLabel="Marcar como pago"
        cancelLabel="Voltar"
        confirmVariant="success"
        onClose={handleClose}
        onConfirm={handleConfirm}
      />
    );

    const rendered = element.type(element.props);
    expect(rendered).not.toBeNull();
    expect(rendered.props.testID).toBe("confirmation-dialog");

    const alertEl = rendered.props.children;
    expect(alertEl.props.title).toBe("Confirmar pagamento");
    expect(alertEl.props.isPresented).toBe(true);

    const nodes = findAllButtons(alertEl);
    const cancelBtn = nodes.find((n) => n.props.label === "Voltar");
    const confirmBtn = nodes.find((n) => n.props.label === "Marcar como pago");

    expect(cancelBtn).toBeDefined();
    expect(cancelBtn.props.role).toBe("cancel");
    expect(confirmBtn).toBeDefined();
    expect(confirmBtn.props.role).toBe("default");

    confirmBtn.props.onPress();
    expect(handleConfirm).toHaveBeenCalledTimes(1);

    cancelBtn.props.onPress();
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("should map destructive confirmVariant to destructive role and disable actions while loading", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    const element = (
      <ConfirmationDialog
        isOpen={true}
        title="Excluir item"
        confirmLabel="Excluir"
        confirmVariant="destructive"
        isLoading={true}
        onClose={handleClose}
        onConfirm={handleConfirm}
      />
    );

    const rendered = element.type(element.props);
    const alertEl = rendered.props.children;
    const nodes = findAllButtons(alertEl);

    const cancelBtn = nodes.find((n) => n.props.role === "cancel");
    const confirmBtn = nodes.find((n) => n.props.role === "destructive");

    expect(confirmBtn).toBeDefined();
    expect(confirmBtn.props.label).toBe("Aguarde...");

    cancelBtn.props.onPress();
    confirmBtn.props.onPress();
    expect(handleClose).not.toHaveBeenCalled();
    expect(handleConfirm).not.toHaveBeenCalled();
  });
});
