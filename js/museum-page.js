import artifacts from "../data/artifacts.json";
import { initArtifacts } from "./artifacts.js";
import { initDialogControls } from "./dialogs.js";

initDialogControls();
initArtifacts(artifacts);
