export function FormFeedback({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  if (error)
    return (
      <p role="alert" className="feedback error-text">
        {error}
      </p>
    );
  if (message)
    return (
      <p role="status" className="feedback">
        {message}
      </p>
    );
  return null;
}
