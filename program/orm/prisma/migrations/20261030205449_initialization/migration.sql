-- CreateEnum
CREATE TYPE "StatusAgenda" AS ENUM ('Em_Trabalho', 'Cancelada', 'Concluida', 'Atrasada');

-- CreateTable
CREATE TABLE "Servico" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "preco" DECIMAL(65,30) NOT NULL,
    "desconto" DECIMAL(65,30),

    CONSTRAINT "Servico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Funcionario" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "especialidade" TEXT NOT NULL,
    "horario_iniciado" TIMESTAMP(3) NOT NULL,
    "horario_finalizado" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Funcionario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Administrador" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "nome_estabelecimento" TEXT NOT NULL,
    "senha" TEXT NOT NULL,

    CONSTRAINT "Administrador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cliente" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Agenda" (
    "id" SERIAL NOT NULL,
    "cliente_fk" INTEGER NOT NULL,
    "funcionario_fk" INTEGER NOT NULL,
    "data_horario" TIMESTAMP(3) NOT NULL,
    "valor_total" DECIMAL(65,30) NOT NULL,
    "status" "StatusAgenda" NOT NULL,
    "descricao" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Agenda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_FuncionarioToServico" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_FuncionarioToServico_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_AgendaToServico" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_AgendaToServico_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Administrador_nome_key" ON "Administrador"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Administrador_nome_estabelecimento_key" ON "Administrador"("nome_estabelecimento");

-- CreateIndex
CREATE INDEX "_FuncionarioToServico_B_index" ON "_FuncionarioToServico"("B");

-- CreateIndex
CREATE INDEX "_AgendaToServico_B_index" ON "_AgendaToServico"("B");

-- AddForeignKey
ALTER TABLE "Agenda" ADD CONSTRAINT "Agenda_cliente_fk_fkey" FOREIGN KEY ("cliente_fk") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Agenda" ADD CONSTRAINT "Agenda_funcionario_fk_fkey" FOREIGN KEY ("funcionario_fk") REFERENCES "Funcionario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FuncionarioToServico" ADD CONSTRAINT "_FuncionarioToServico_A_fkey" FOREIGN KEY ("A") REFERENCES "Funcionario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FuncionarioToServico" ADD CONSTRAINT "_FuncionarioToServico_B_fkey" FOREIGN KEY ("B") REFERENCES "Servico"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AgendaToServico" ADD CONSTRAINT "_AgendaToServico_A_fkey" FOREIGN KEY ("A") REFERENCES "Agenda"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AgendaToServico" ADD CONSTRAINT "_AgendaToServico_B_fkey" FOREIGN KEY ("B") REFERENCES "Servico"("id") ON DELETE CASCADE ON UPDATE CASCADE;
