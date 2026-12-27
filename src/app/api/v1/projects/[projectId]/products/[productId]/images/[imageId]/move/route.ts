import { assertSameOrigin, handleApi, parseJsonBody, requireActor } from "@/app/api/_lib/http";
import { moveProductImage } from "@/application/products";
import { productImageMoveSchema } from "../../../../../../../schemas";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ projectId: string; productId: string; imageId: string }> };

export async function POST(request: Request, context: Context) {
  return handleApi(async () => {
    assertSameOrigin(request);
    const actor = await requireActor(request);
    const { projectId, productId, imageId } = await context.params;
    const { direction } = await parseJsonBody(request, productImageMoveSchema);
    await moveProductImage(actor, projectId, productId, imageId, direction);
  });
}
