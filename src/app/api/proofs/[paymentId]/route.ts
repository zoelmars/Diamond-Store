import { auth } from "@/auth";
import { prisma } from "@/server/db";
import { readProof } from "@/server/services/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ paymentId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { paymentId } = await params;

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: {
      proofPath: true,
      proofMimeType: true,
      proofOriginalName: true,
      order: { select: { userId: true } },
    },
  });

  if (!payment) {
    return new Response("Not Found", { status: 404 });
  }

  const isAdmin = session.user.role === "ADMIN";
  if (!isAdmin && payment.order.userId !== session.user.id) {
    return new Response("Forbidden", { status: 403 });
  }

  const buffer = await readProof(payment.proofPath);
  if (!buffer) {
    return new Response("Not Found", { status: 404 });
  }

  const filename = encodeURIComponent(
    payment.proofOriginalName ?? `bukti-${paymentId}`,
  );

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": payment.proofMimeType,
      "Content-Disposition": `inline; filename*=UTF-8''${filename}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
