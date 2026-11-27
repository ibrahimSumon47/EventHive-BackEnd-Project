import app from "./app";
import { pool } from "./config/db";
import { env } from "./config/env";

const startServer = async (): Promise<void> => {
    try {
        const result = await pool.query<{ table_name: string }>(
            `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`
        );
        const tables = result.rows.map((row) => row.table_name).join(", ");
        console.log("PostgreSQL connected successfully");
        console.log("Found tables in database:", tables || "none");

        app.listen(env.PORT, () => {
            console.log(`Server is running on http://localhost:${env.PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

if (!process.env.VERCEL) {
    startServer();
}

export default app;