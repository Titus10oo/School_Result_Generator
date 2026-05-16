import { prisma } from "../lib/prisma";

async function main() {
  const deleted = await prisma.resultVersion.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });

  console.log(`Deleted ${deleted.count} expired result version(s).`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
