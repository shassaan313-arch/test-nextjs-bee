/** Centred card layout shared by sign-in, registration and trade application. */
export function AccountShell({
  title,
  text,
  wide,
  children,
}: {
  title: string;
  text?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="container section account-page">
      <div className={wide ? "account-card account-card-wide" : "account-card"}>
        <h1>{title}</h1>
        {text && <p className="account-intro">{text}</p>}
        {children}
      </div>
    </div>
  );
}
