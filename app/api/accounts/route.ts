import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createAccountSchema = z.object({
  name: z.string().min(1).max(80),
  slug: z
    .string()
    .min(2)
    .max(48)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, slug } = parsed.data;

  const existing = await prisma.account.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: "Este slug já está em uso. Escolha outro." },
      { status: 409 }
    );
  }

  const account = await prisma.$transaction(async (tx) => {
    const newAccount = await tx.account.create({
      data: { name, slug },
    });

    await tx.accountMember.create({
      data: {
        accountId: newAccount.id,
        userId: session.user.id,
        role: "admin",
        acceptedAt: new Date(),
      },
    });

    return newAccount;
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      accountId: account.id,
      action: "create_account",
      resource: `account:${account.id}`,
      metadata: { name, slug },
    },
  });

  return NextResponse.json({ id: account.id, slug: account.slug }, { status: 201 });
}
