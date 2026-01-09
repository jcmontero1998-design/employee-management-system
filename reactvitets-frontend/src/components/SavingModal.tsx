type SavingModalProps = {
  show: boolean;
  message?: string;
};

export default function SavingModal({
  show,
  message = "Saving...",
}: SavingModalProps) {
  if (!show) return null;

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1080 }}
    >
      <div className="toast show align-items-center text-bg-primary border-0">
        <div className="d-flex">
          <div className="toast-body d-flex align-items-center gap-2">
            <div
              className="spinner-border spinner-border-sm"
              role="status"
            />
            <span>{message}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
