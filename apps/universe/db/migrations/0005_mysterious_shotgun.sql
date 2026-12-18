ALTER TABLE "claude_clients" RENAME TO "mcp_clients";--> statement-breakpoint
ALTER TABLE "mcp_clients" DROP CONSTRAINT "claude_clients_user_id_client_id_pk";--> statement-breakpoint
ALTER TABLE "mcp_clients" ADD CONSTRAINT "mcp_clients_user_id_client_id_pk" PRIMARY KEY("user_id","client_id");--> statement-breakpoint
ALTER TABLE "mcp_clients" ADD COLUMN "client_name" text;