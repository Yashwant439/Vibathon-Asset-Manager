import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sessionsTable, messagesTable } from "@workspace/db";
import { eq, desc, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: sessionsTable.id,
        title: sessionsTable.title,
        createdAt: sessionsTable.createdAt,
        updatedAt: sessionsTable.updatedAt,
        messageCount: count(messagesTable.id),
      })
      .from(sessionsTable)
      .leftJoin(messagesTable, eq(messagesTable.sessionId, sessionsTable.id))
      .groupBy(sessionsTable.id)
      .orderBy(desc(sessionsTable.updatedAt));

    res.json({ sessions: rows });
  } catch {
    res.status(500).json({ error: "Failed to list sessions" });
  }
});

router.post("/", async (req, res) => {
  const { title } = req.body as { title: string };

  if (!title) {
    res.status(400).json({ error: "title is required" });
    return;
  }

  try {
    const [session] = await db
      .insert(sessionsTable)
      .values({ title })
      .returning();

    res.status(201).json({ ...session, messageCount: 0 });
  } catch {
    res.status(500).json({ error: "Failed to create session" });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [session] = await db
      .select()
      .from(sessionsTable)
      .where(eq(sessionsTable.id, id));

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    const messages = await db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.sessionId, id))
      .orderBy(messagesTable.createdAt);

    res.json({ ...session, messages });
  } catch {
    res.status(500).json({ error: "Failed to get session" });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.delete(sessionsTable).where(eq(sessionsTable.id, id));
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete session" });
  }
});

router.post("/:id/messages", async (req, res) => {
  const { id } = req.params;
  const { role, content, agentType, agentName } = req.body as {
    role: "user" | "assistant";
    content: string;
    agentType?: string;
    agentName?: string;
  };

  if (!role || !content) {
    res.status(400).json({ error: "role and content are required" });
    return;
  }

  try {
    const [message] = await db
      .insert(messagesTable)
      .values({ sessionId: id, role, content, agentType, agentName })
      .returning();

    await db
      .update(sessionsTable)
      .set({ updatedAt: new Date() })
      .where(eq(sessionsTable.id, id));

    res.status(201).json(message);
  } catch {
    res.status(500).json({ error: "Failed to add message" });
  }
});

export default router;
