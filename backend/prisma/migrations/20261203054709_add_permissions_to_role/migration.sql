-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "permissions" JSONB NOT NULL DEFAULT '[]';
