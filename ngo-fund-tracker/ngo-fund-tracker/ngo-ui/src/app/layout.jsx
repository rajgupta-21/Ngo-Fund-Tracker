import "../styles/globals.css";
import { Web3Provider } from "../lib/Web3Context";
import { AuthProvider } from "../lib/AuthContext";

export const metadata = {
  title: "NGO Fund Tracker — Blockchain Transparency",
  description: "Track donations and spending for non-profit organisations on the blockchain",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Web3Provider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </Web3Provider>
      </body>
    </html>
  );
}