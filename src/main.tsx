// Polyfills
// Some web3/libs (e.g. WalletConnect internals) may assume Node's `Buffer` exists.
// Vite doesn't polyfill Node globals by default.
import { Buffer } from "buffer";

if (!(globalThis as any).Buffer) {
  (globalThis as any).Buffer = Buffer;
}

import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
