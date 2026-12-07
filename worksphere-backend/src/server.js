import { createApp } from "./app.js";
import { migrate } from "./db/pool.js";

const PORT = process.env.PORT || 4000;
migrate().then(() => {
  createApp().listen(PORT, () => console.log(`WorkSphere PG API running on http://localhost:${PORT}`));
});
