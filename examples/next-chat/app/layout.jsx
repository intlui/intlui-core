import '@intlui/react/styles.css';
import './style.css';
export const metadata = {
  title: 'IntlUI chat',
  description: 'React chat with DIL from your server',
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
