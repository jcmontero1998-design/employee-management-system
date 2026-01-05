interface PageHeaderProps {
  title: string;
  buttonLabel?: string;
  buttonType?: string;
  onButtonClick?: () => void;
  showButton?: boolean;
}

const PageHeader = ({
  title,
  buttonLabel = "Add Page",
  buttonType = "add",
  onButtonClick,
  showButton = true,
}: PageHeaderProps) => {
  const IsShowControls = showButton;
  return (
    <div className="mb-2">
      <h4 className="mb-4">{title}</h4>
      {IsShowControls && (
        <div className="row g-3">
          <div className="col-md-3">
            {showButton && (
              <button
                className="btn btn-primary btn-sm"
                onClick={onButtonClick}
              >
                {buttonType == "add" && <i className="bi bi-plus-circle me-2"></i>}
                {buttonLabel}
              </button>
            )}
          </div>
          <div className="col-md-3"></div>
        </div>
      )}
    </div>
  );
};

export default PageHeader;
