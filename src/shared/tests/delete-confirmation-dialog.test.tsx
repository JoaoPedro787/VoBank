import { DeleteConfirmationDialog } from "../components/DeleteConfirmationDialog";

describe("DeleteConfirmationDialog (Unit & TDD)", () => {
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

    const rendered = DeleteConfirmationDialog({
      isOpen: false,
      title: "Excluir Item",
      onClose: handleClose,
      onConfirm: handleConfirm,
    });

    expect(rendered).toBeNull();
  });

  it("should render AlertDialog with title, description and callbacks when isOpen is true", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = DeleteConfirmationDialog({
      isOpen: true,
      title: "Excluir Cartão",
      description: "Esta ação não pode ser desfeita.",
      confirmText: "Sim, excluir",
      cancelText: "Voltar",
      onClose: handleClose,
      onConfirm: handleConfirm,
    });

    expect(rendered).not.toBeNull();
    expect(rendered.props.open).toBe(true);

    const content = findByTestID(rendered, "delete-confirmation-dialog");
    const cancelBtn = findByTestID(rendered, "delete-confirmation-dialog-cancel");
    const confirmBtn = findByTestID(rendered, "delete-confirmation-dialog-confirm");

    expect(content).not.toBeNull();
    expect(cancelBtn.props.children.props.children).toBe("Voltar");
    expect(confirmBtn.props.children.props.children).toBe("Sim, excluir");

    confirmBtn.props.onPress();
    expect(handleConfirm).toHaveBeenCalledTimes(1);

    cancelBtn.props.onPress();
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("should support confirmLabel and itemName fallback props and block actions when loading", () => {
    const handleClose = jest.fn();
    const handleConfirm = jest.fn();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rendered: any = DeleteConfirmationDialog({
      isOpen: true,
      title: "Excluir Pessoa",
      itemName: "João",
      confirmLabel: "Excluir",
      isLoading: true,
      onClose: handleClose,
      onConfirm: handleConfirm,
    });

    const cancelBtn = findByTestID(rendered, "delete-confirmation-dialog-cancel");
    const confirmBtn = findByTestID(rendered, "delete-confirmation-dialog-confirm");

    expect(cancelBtn.props.disabled).toBe(true);
    expect(confirmBtn.props.disabled).toBe(true);

    cancelBtn.props.onPress();
    confirmBtn.props.onPress();
    expect(handleClose).not.toHaveBeenCalled();
    expect(handleConfirm).not.toHaveBeenCalled();
  });
});
