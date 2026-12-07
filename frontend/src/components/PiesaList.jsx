import PiesaCard from "./PiesaCard.jsx";

export default function PiesaList({ piese, onToggle, onDelete }) {
  if (piese.length === 0) {
    return (
      <p className="empty" data-testid="empty">
        Nu există nicio piesă în catalog.
      </p>
    );
  }

  return (
    <ul className="item-list item-grid">
      {piese.map((piesa) => (
        <PiesaCard
          key={piesa.id}
          piesa={piesa}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
