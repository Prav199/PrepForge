const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@prepai.dev' },
    update: { role: 'ADMIN' },
    create: {
      email: 'admin@prepai.dev',
      password: '$2a$10$xyz',
      name: 'Platform Admin',
      role: 'ADMIN',
    },
  });
  console.log('Admin user updated successfully. Role:', admin.role);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
