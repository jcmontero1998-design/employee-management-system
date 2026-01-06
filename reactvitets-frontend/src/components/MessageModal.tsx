import React from "react";
import { Modal, Button } from "react-bootstrap";

type MessageVariant = "info" | "success" | "warning" | "danger";

interface MessageModalProps {
  show: boolean;
  title?: string;
  message: string | React.ReactNode;
  variant?: MessageVariant;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
}

const variantMap = {
  info: "primary",
  success: "success",
  warning: "warning",
  danger: "danger",
};

const MessageModal: React.FC<MessageModalProps> = ({
  show,
  title = "Message",
  message,
  variant = "info",
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
  onConfirm,
  onClose
}) => {
  const btnVariant = variantMap[variant];

  const handleConfirm = () => {
    onConfirm?.();
    onClose();
  };

  return (
    <Modal show={show} onHide={onClose} centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>{message}</Modal.Body>

      <Modal.Footer>
        {showCancel && (
          <Button variant="secondary" onClick={onClose}>
            {cancelText}
          </Button>
        )}

        <Button variant={btnVariant} onClick={handleConfirm}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default MessageModal;

/* Usage */
/*  <MessageModal
        show={show}
        title="Info"
        message="The total number of rows is less than the entries per page; therefore, page entries will not proceed."
        variant="success"
        onClose={() => setShow(false)}
      /> */
