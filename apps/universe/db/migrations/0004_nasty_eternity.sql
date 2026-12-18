CREATE TABLE "claude_clients" (
	"user_id" text NOT NULL,
	"client_id" text NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "claude_clients_user_id_client_id_pk" PRIMARY KEY("user_id","client_id")
);
