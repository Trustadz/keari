import { assertSameOrigin, handleApi, requireActor } from "@/app/api/_lib/http";
import { setProductWishlist } from "@/application/wishlist";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ projectId: string; productId: string }> };

export async function POST(request: Request, context: Context) {
  return handleApi(async () => {
    assertSameOrigin(request);
    const actor = await requireActor(request);
    const { projectId, productId } = await context.params;
    return setProductWishlist(actor, projectId, productId, true);
  });
}

export async function DELETE(request: Request, context: Context) {
  return handleApi(async () => {
    assertSameOrigin(request);
    const actor = await requireActor(request);
    const { projectId, productId } = await context.params;
    await setProductWishlist(actor, projectId, productId, false);
  }, { status: 204 });
}
