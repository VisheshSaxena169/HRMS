import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PLANS = [
  {
    name: "Starter",
    code: "STARTER",
    priceInr: 999,
    maxEmployees: 25,
    features: ["CORE_HR", "ATTENDANCE", "LEAVE"],
  },
  {
    name: "Growth",
    code: "GROWTH",
    priceInr: 2499,
    maxEmployees: 100,
    features: ["CORE_HR", "ATTENDANCE", "LEAVE", "PAYROLL"],
  },
  {
    name: "Enterprise",
    code: "ENTERPRISE",
    priceInr: 5999,
    maxEmployees: 1000,
    features: ["CORE_HR", "ATTENDANCE", "LEAVE", "PAYROLL", "CUSTOM_ROLES"],
  },
];

async function main() {
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      update: {
        name: plan.name,
        priceInr: plan.priceInr,
        maxEmployees: plan.maxEmployees,
        features: plan.features,
        isActive: true,
      },
      create: plan,
    });
  }
  console.log("Seeded SaaS pricing plans successfully.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());