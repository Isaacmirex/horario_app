
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('123456', 10);

    const user = await prisma.user.upsert({
        where: { email: 'isaacmirex@gmail.com' },
        update: { password },
        create: {
            email: 'isaacmirex@gmail.com',
            name: 'Isaac Romero',
            password,
            role: 'USER',
        },
    });

    console.log({ user });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
