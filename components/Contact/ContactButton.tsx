import styles from "./ContactButton.module.css";

export default function ContactButton({
  isSubmitting,
}: {
  isSubmitting?: boolean;
}): JSX.Element {
  return (
    <button type="submit" className={styles.parent} disabled={isSubmitting}>
      {isSubmitting ? "送信中..." : "送信"}
    </button>
  );
}
