// app/layout.js
export const metadata = {
  title: 'KEA Building Projects',
  description: 'Projects & Expenses Tracker',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
