import { assertSameOrigin, handleApi, parseJsonBody, requireActor } from "@/app/api/_lib/http";
import { addProductImage } from "@/application/products";
import { productImageCreateSchema } from "../../../../../schemas";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ projectId: string; productId: string }> };

export async function POST(request: Request, context: Context) {
  return handleApi(
    async () => {
      assertSameOrigin(request);
      const actor = await requireActor(request);
      const { projectId, productId } = await context.params;
      const body = await parseJsonBody(request, productImageCreateSchema);
      return addProductImage(actor, projectId, productId, body.assetId);
    },
    { status: 201 },
  );
}
