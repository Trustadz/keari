import { assertSameOrigin, handleApi, parseJsonBody, requireActor } from "@/app/api/_lib/http";
import { changeProductShop, removeProductShop } from "@/application/products";
import { productShopUpdateSchema } from "../../../../../../schemas";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ projectId: string; productId: string; shopId: string }> };

export async function PATCH(request: Request, context: Context) {
  return handleApi(async () => {
    assertSameOrigin(request);
    const actor = await requireActor(request);
    const { projectId, productId, shopId } = await context.params;
    const body = await parseJsonBody(request, productShopUpdateSchema);
    return changeProductShop(actor, projectId, productId, shopId, body);
  });
}

export async function DELETE(request: Request, context: Context) {
  return handleApi(
    async () => {
      assertSameOrigin(request);
      const actor = await requireActor(request);
      const { projectId, productId, shopId } = await context.params;
      await removeProductShop(actor, projectId, productId, shopId);
    },
    { status: 204 },
  );
}
