ALTER TABLE "invoices" ADD COLUMN "invitation_id" uuid;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "invoices_invitation_idx" ON "invoices" USING btree ("invitation_id");--> statement-breakpoint
-- Payments made before invoices were tied to an invitation belong to the first invitation of that account.
UPDATE "invoices" SET "invitation_id" = (SELECT "id" FROM "invitations" WHERE "invitations"."user_id" = "invoices"."user_id" ORDER BY "created_at" LIMIT 1) WHERE "invitation_id" IS NULL;
