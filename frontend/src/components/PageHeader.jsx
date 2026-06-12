export default function PageHeader({ title, description, action }) {
  return (
    <header className="page-header">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}
