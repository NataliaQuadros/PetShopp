const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.category.deleteMany({});
  
  await prisma.category.createMany({
    data: [
      { name: 'Rações' },
      { name: 'Acessórios' },
      { name: 'Brinquedos' }
    ]
  });

  console.log('Categorias cadastradas com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });