import "server-only";
import { Sequelize } from "sequelize";

import { getServerEnv } from "@/lib/config/env";
import { initializeModels } from "@/lib/db/models";

const globalForSequelize = globalThis as typeof globalThis & {
  sprintProSequelize?: Sequelize;
};

export function getSequelize(): Sequelize {
  if (!globalForSequelize.sprintProSequelize) {
    const { DATABASE_URL } = getServerEnv();

    const sequelize = new Sequelize(DATABASE_URL, {
      dialect: "postgres",
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30_000,
        idle: 10_000,
      },
    });

    initializeModels(sequelize);
    globalForSequelize.sprintProSequelize = sequelize;
  }

  return globalForSequelize.sprintProSequelize;
}
