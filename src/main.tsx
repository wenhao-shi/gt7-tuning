import { createRoot } from "react-dom/client";
import { connectUrl } from "./ui/share.ts";
import { Shell } from "./ui/Shell.tsx";

connectUrl();
createRoot(document.getElementById("root")!).render(<Shell />);
