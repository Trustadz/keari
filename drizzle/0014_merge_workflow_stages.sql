-- owner: projects
UPDATE "projects"."project" SET "workflow" = 'inbox' WHERE "workflow" = 'backlog';
UPDATE "projects"."project" SET "workflow" = 'decided' WHERE "workflow" = 'ready';
