import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/theme.scss";
import StoreProviders from "../context/StoreProviders";

export const metadata = {
  title: {
    default: "iSpot® — Find your next favorite",
    template: "%s | iSpot®"
  },
  description: "Explore phones, computers, accessories and more at iSpot. Sample catalog for demonstration only.",
  openGraph: {
    title: "iSpot® — Find your next favorite",
    description: "Explore the iSpot demo electronics catalog.",
    type: "website",
    siteName: "iSpot®"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <StoreProviders>{children}</StoreProviders>
      </body>
    </html>
  );
}
