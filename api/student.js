import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

export default async function handler(req, res) {
    const action = req.query.action || "";

    try {
        // सगळ्या विद्यार्थ्यांची यादी
        if (action === "list") {
            const rows = await sql`SELECT * FROM students ORDER BY id DESC`;
            return res.status(200).json(rows);
        }

        // नवीन विद्यार्थी add करणे
        if (action === "add") {
            const { name, email, course, phone } = req.body;

            if (!name || !email || !course) {
                return res.status(400).json({ success: false, error: "Missing fields" });
            }

            await sql`
                INSERT INTO students (name, email, course, phone)
                VALUES (${name.trim()}, ${email.trim()}, ${course.trim()}, ${(phone || "").trim()})
            `;
            return res.status(200).json({ success: true });
        }

        // विद्यार्थी delete करणे
        if (action === "delete") {
            const { id } = req.body;
            await sql`DELETE FROM students WHERE id = ${Number(id)}`;
            return res.status(200).json({ success: true });
        }

        return res.status(400).json({ error: "Invalid action" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: "Server error" });
    }
}