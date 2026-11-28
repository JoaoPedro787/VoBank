import { ConfirmationDialog } from "../components/ConfirmationDialog";

describe("ConfirmationDialog (Unit & TDD)", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const findByTestID = (node: any, targetId: string): any => {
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
  };

  it("should return null when isOpen is false", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    const rendered = ConfirmationDialog({
      isOpen: false,
      title: "Confirmar pagamento",
      onClose: handleClose,
      onConfirm: handleConfirm,
    });

    expect(rendered).toBeNull();
  });

  it("should render AlertDialog with title, description, labels and callbacks when isOpen is true", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = ConfirmationDialog({
      isOpen: true,
      title: "Confirmar pagamento",
      description: 'Deseja marcar "Mercado" como paga?',
      confirmLabel: "Marcar como pago",
      cancelLabel: "Voltar",
      confirmVariant: "success",
      onClose: handleClose,
      onConfirm: handleConfirm,
    });

    expect(rendered).not.toBeNull();
    expect(rendered.props.open).toBe(true);

    const content = findByTestID(rendered, "confirmation-dialog");
    const cancelBtn = findByTestID(rendered, "confirmation-dialog-cancel");
    const confirmBtn = findByTestID(rendered, "confirmation-dialog-confirm");

    expect(content).not.toBeNull();
    expect(cancelBtn).not.toBeNull();
    expect(confirmBtn).not.toBeNull();
    expect(cancelBtn.props.children.props.children).toBe("Voltar");
    expect(confirmBtn.props.children.props.children).toBe("Marcar como pago");
    expect(confirmBtn.props.closeOnPress).toBe(false);

    confirmBtn.props.onPress();
    expect(handleConfirm).toHaveBeenCalledTimes(1);

    cancelBtn.props.onPress();
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("should disable actions and block callbacks while isLoading is true", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = ConfirmationDialog({
      isOpen: true,
      title: "Excluir item",
      confirmLabel: "Excluir",
      confirmVariant: "destructive",
      isLoading: true,
      onClose: handleClose,
      onConfirm: handleConfirm,
    });

    const cancelBtn = findByTestID(rendered, "confirmation-dialog-cancel");
    const confirmBtn = findByTestID(rendered, "confirmation-dialog-confirm");

    expect(cancelBtn.props.disabled).toBe(true);
    expect(confirmBtn.props.disabled).toBe(true);

    cancelBtn.props.onPress();
    confirmBtn.props.onPress();
    expect(handleClose).not.toHaveBeenCalled();
    expect(handleConfirm).not.toHaveBeenCalled();
  });
});
