import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { deleteOAuthTokens } from "@/lib/aws/secrets";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ type: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type } = await params;
  const body = await req.json().catch(() => ({}));
  const { accountSlug } = body as { accountSlug?: string };

  if (!accountSlug) {
    return NextResponse.json({ error: "accountSlug is required" }, { status: 400 });
  }

  const account = await prisma.account.findUnique({
    where: { slug: accountSlug },
  });
  if (!account) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  // Verify the user has access to this account
  const userType = (session.user as { userType?: string }).userType ?? "client";
  if (userType !== "internal") {
    const membership = await prisma.accountMember.findFirst({
      where: { userId: session.user.id, accountId: account.id, acceptedAt: { not: null } },
    });
    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const source = await prisma.dataSource.findFirst({
    where: { accountId: account.id, type },
  });

  if (!source) {
    return NextResponse.json({ error: "Integration not found" }, { status: 404 });
  }

  // Delete secret from AWS Secrets Manager (best-effort)
  if (source.secretName) {
    try {
      await deleteOAuthTokens(source.secretName);
    } catch {
      // If the secret doesn't exist in AWS, continue with DB cleanup
    }
  }

  // Mark the data source as disconnected
  await prisma.dataSource.update({
    where: { id: source.id },
    data: { status: "disconnected", secretName: null, updatedAt: new Date() },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      accountId: account.id,
      action: "disconnect_datasource",
      resource: `data_source:${source.id}`,
      metadata: { type },
    },
  });

  return NextResponse.json({ success: true });
}
