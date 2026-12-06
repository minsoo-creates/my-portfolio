import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";

/** @param {{ title: string, closeLabel: string, onClose: () => void, icon?: import("react").ReactNode, subtitle?: import("react").ReactNode, children: import("react").ReactNode }} props */
// eslint-disable-next-line react/prop-types -- The props are typed above.
export const DetailDialog = ({ title, closeLabel, onClose, icon, subtitle, children }) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  return (
    <dialog
      className="detail-dialog panel"
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="detail-dialog-body">
        <div className="detail-dialog-heading">
          {icon}
          <div className="detail-dialog-title">
            <h2 id={titleId} className="panel-title">{title}</h2>
            {subtitle}
          </div>
          <button
            type="button"
            className="icon-button detail-dialog-close"
            aria-label={closeLabel}
            onClick={() => dialogRef.current.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};
