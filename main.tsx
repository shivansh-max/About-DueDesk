import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import DueDeskStory from "./DueDeskStory";

const root = document.getElementById("root");
if (!root) throw new Error("Missing app root element");

createRoot(root).render(
  <StrictMode>
    <DueDeskStory />
  </StrictMode>,
);
