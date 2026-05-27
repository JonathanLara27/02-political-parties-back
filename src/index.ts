import { createServer } from "./server";

const server = createServer();

console.log(`Server is running on port http://localhost:${server.port}`);