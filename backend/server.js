// server.js
import "dotenv/config";
import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`HRMS backend running on http://localhost:${PORT}`);
});