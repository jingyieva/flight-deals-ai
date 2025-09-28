// apps/web/tests/prisma.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/db";

describe("Prisma Client (Subscriber)", () => {
  // 在測試前清空 subscriber 表，避免重複資料
  beforeAll(async () => {
    await prisma.subscriber.deleteMany({});
  });

  // 測試新增一個 Subscriber
  it("should create a new subscriber", async () => {
    const sub = await prisma.subscriber.create({
      data: {
        email: "test@example.com",
        locale: "zh-TW",
      },
    });

    expect(sub.id).toBeDefined();
    expect(sub.email).toBe("test@example.com");
  });

  // 測試查詢 Subscriber
  it("should find the created subscriber", async () => {
    const found = await prisma.subscriber.findUnique({
      where: { email: "test@example.com" },
    });

    expect(found).not.toBeNull();
    expect(found?.locale).toBe("zh-TW");
  });

  // 測試刪除 Subscriber
  it("should delete the subscriber", async () => {
    await prisma.subscriber.delete({
      where: { email: "test@example.com" },
    });

    const found = await prisma.subscriber.findUnique({
      where: { email: "test@example.com" },
    });

    expect(found).toBeNull();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
