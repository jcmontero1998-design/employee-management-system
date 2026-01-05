interface PageHeaderProps {
  title: string;
  buttonLabel?: string;
  onButtonClick?: () => void;
  showButton?: boolean;
}

const PageHeader = ({
  title,
  buttonLabel = "Add",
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
