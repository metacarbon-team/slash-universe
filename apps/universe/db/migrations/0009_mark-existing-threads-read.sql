-- Marks every thread that exists now as read for everyone the database knows: anyone who has made,
-- assigned, published, edited, commented, resolved, had a canvas open or connected their Claude.
-- Without it, every existing thread with someone else's comment would start out unread for all.
-- People are Clerk users, not rows, so someone who has never done any of that isn't here; their old
-- threads start unread. Threads started from now on go by comment_reads alone.
INSERT INTO "comment_reads" ("user_id", "thread_id", "read_at")
SELECT people."user_id", threads."id", now()
FROM (
	SELECT "created_by" AS "user_id" FROM "canvases"
	UNION SELECT "assignee_id" FROM "canvases" WHERE "assignee_id" IS NOT NULL
	UNION SELECT "published_by" FROM "canvas_versions" WHERE "published_by" IS NOT NULL
	UNION SELECT "updated_by" FROM "draft_files"
	UNION SELECT "author_id" FROM "comments"
	UNION SELECT "resolved_by" FROM "comments" WHERE "resolved_by" IS NOT NULL
	UNION SELECT "user_id" FROM "canvas_presence"
	UNION SELECT "actor_id" FROM "activity"
	UNION SELECT "user_id" FROM "mcp_clients"
) AS people
CROSS JOIN (SELECT "id" FROM "comments" WHERE "parent_id" IS NULL) AS threads
ON CONFLICT ("user_id", "thread_id") DO NOTHING;
