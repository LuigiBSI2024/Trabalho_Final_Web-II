-- AlterTable
ALTER TABLE "Administrador" ADD COLUMN IF NOT EXISTS "foto_perfil" TEXT;

-- AlterTable
ALTER TABLE "Cliente" ADD COLUMN IF NOT EXISTS "foto_perfil" TEXT;
