
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import "./index.css";

  document.getElementById('initial-loader')?.remove();
  createRoot(document.getElementById("root")!).render(<App />);
  