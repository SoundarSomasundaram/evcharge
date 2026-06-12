export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-state">
      <span className="error-icon">!</span>
      <h3>Unable to load data</h3>
      <p>{message || 'Something went wrong. Make sure the API server is running on port 3000.'}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
