import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";


const pool = new Pool({ connectionString: process.env.DATABASE_URL })

// 2. Bọc bể kết nối này vào Adapter của Prisma v7
const adapter = new PrismaPg(pool)

// 3. Khởi tạo Prisma Client bằng cách truyền adapter vừa tạo vào
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.apartment.createMany({
    data: [
      { projectName: 'Ocean Park', roomCount: 2, price: 2.8, status: 'Còn hàng' },
      { projectName: 'Ocean Park', roomCount: 3, price: 4.2, status: 'Đã cọc' },
      { projectName: 'Smart City', roomCount: 1, price: 1.9, status: 'Còn hàng' },
      { projectName: 'Smart City', roomCount: 2, price: 3.1, status: 'Còn hàng' },
    ],
  });
  console.log('Nạp dữ liệu mẫu thành công!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });