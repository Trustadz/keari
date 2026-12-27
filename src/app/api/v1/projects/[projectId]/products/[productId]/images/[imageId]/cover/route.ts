import { assertSameOrigin, handleApi, requireActor } from "@/app/api/_lib/http";
import { setProductImageCover } from "@/application/products";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ projectId: string; productId: string; imageId: string }> };

export async function POST(request: Request, context: Context) {
  return handleApi(async () => {
    assertSameOrigin(request);
    const actor = await requireActor(request);
    const { projectId, productId, imageId } = await context.params;
    return setProductImageCover(actor, projectId, productId, imageId);
  });
}
