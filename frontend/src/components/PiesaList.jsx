import PiesaRow from "./PiesaRow.jsx";
import styles from "./PiesaList.module.css";

// Lista de piese, câte una pe rând. `estePropriu(piesa)` decide unde apar butoanele de admin.
export default function PiesaList({ piese, estePropriu = () => false, ascundeAdmin = false, onToggle, onDelete, onEdit, mesajGol }) {
  if (piese.length === 0) {
    return (
      <p className="empty" data-testid="empty">
        {mesajGol ?? "Nu există nicio piesă care să corespundă filtrelor."}
      </p>
    );
  }

  return (
    <ul className={styles.list}>
      {piese.map((piesa) => (
        <PiesaRow
          key={piesa.id}
          piesa={piesa}
          esteProprie={estePropriu(piesa)}
          ascundeAdmin={ascundeAdmin}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
