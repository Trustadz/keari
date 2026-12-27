import { assertSameOrigin, handleApi, requireActor } from "@/app/api/_lib/http";
import { handleImageApi } from "@/app/api/_lib/image";
import { getProductImageById } from "@/application/media";
import { removeProductImage } from "@/application/products";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ projectId: string; productId: string; imageId: string }> };

export async function GET(request: Request, context: Context) {
  return handleImageApi(async () => {
    const actor = await requireActor(request);
    const { projectId, productId, imageId } = await context.params;
    return getProductImageById(actor, projectId, productId, imageId);
  });
}

export async function DELETE(request: Request, context: Context) {
  return handleApi(
    async () => {
      assertSameOrigin(request);
      const actor = await requireActor(request);
      const { projectId, productId, imageId } = await context.params;
      await removeProductImage(actor, projectId, productId, imageId);
    },
    { status: 204 },
  );
}
