-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "published" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "publishedAt" TIMESTAMP(3);

-- Posts that existed before this migration were already public: keep them so.
UPDATE "Post" SET "published" = true, "publishedAt" = "createdAt";
