import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/theme.scss";
import StoreProviders from "../context/StoreProviders";

export const metadata = {
  title: "iSpot — Find your next favorite",
  description: "Explore phones, computers, accessories and more at iSpot. Sample catalog for demonstration only."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><StoreProviders>{children}</StoreProviders></body>
    </html>
  );
}
