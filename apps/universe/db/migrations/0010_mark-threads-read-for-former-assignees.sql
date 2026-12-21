-- 0009 marked existing threads read for everyone the database knew, but took assignees from
-- canvases.assignee_id, which holds only the current one. Someone once assigned and since moved off,
-- with nothing else to their name, is only in the activity of canvas.assign: before and after it.
-- They get the same, so their old threads don't start unread.
INSERT INTO "comment_reads" ("user_id", "thread_id", "read_at")
SELECT people."user_id", threads."id", now()
FROM (
	SELECT "before"->>'assigneeId' AS "user_id" FROM "activity" WHERE "action" = 'canvas.assign' AND "before"->>'assigneeId' IS NOT NULL
	UNION SELECT "after"->>'assigneeId' FROM "activity" WHERE "action" = 'canvas.assign' AND "after"->>'assigneeId' IS NOT NULL
) AS people
CROSS JOIN (SELECT "id" FROM "comments" WHERE "parent_id" IS NULL) AS threads
ON CONFLICT ("user_id", "thread_id") DO NOTHING;
