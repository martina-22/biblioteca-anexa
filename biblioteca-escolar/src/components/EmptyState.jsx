import { SearchX } from "lucide-react";

export default function EmptyState({
  icon: Icon = SearchX,
  title = "No se encontraron resultados",
  description = "Intenta buscar con otros términos o ajustando los filtros seleccionados.",
  actionText,
  onAction,
}) {
  return (
    <div className="empty-state" role="alert" aria-live="assertive">
      <div className="empty-state-icon-wrap" aria-hidden="true">
        <Icon size={44} className="empty-state-icon" />
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{description}</p>
      {actionText && onAction && (
        <button
          type="button"
          className="empty-state-action-btn"
          onClick={onAction}
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
