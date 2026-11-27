import { definePrismaConfig } from "prisma/config";
import { defineConfig, prisma7Schema } from "@prisma/orm-postgres/config";
export default definePrismaConfig({orm:defineConfig({contract:prisma7Schema("schema.prisma"),output:"generated/v8",db:{connection:process.env.DATABASE_URL}})});