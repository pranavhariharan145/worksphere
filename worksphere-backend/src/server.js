import { createApp } from "./app.js";

const PORT = process.env.PORT || 4000;
createApp().listen(PORT, () => {
  console.log(`WorkSphere API v1 running on http://localhost:${PORT}`);
});
