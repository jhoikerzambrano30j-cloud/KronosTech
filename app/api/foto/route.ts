import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STORAGE_PATH = "/storage/v1/object/public/productos/";

export async function GET(request: Request) {
  const source = new URL(request.url).searchParams.get("url");
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!source || !supabaseUrl) {
    return new NextResponse("Falta la imagen", { status: 400 });
  }

  let imageUrl: URL;
  let allowedHost: string;
  try {
    imageUrl = new URL(source);
    allowedHost = new URL(supabaseUrl).host;
  } catch {
    return new NextResponse("URL inválida", { status: 400 });
  }

  if (
    imageUrl.host !== allowedHost ||
    !imageUrl.pathname.startsWith(STORAGE_PATH)
  ) {
    return new NextResponse("Imagen no permitida", { status: 403 });
  }

  const response = await fetch(imageUrl.toString(), {
    next: { revalidate: 86400 },
  });

  if (!response.ok) {
    return new NextResponse("Imagen no encontrada", { status: 404 });
  }

  const buffer = await response.arrayBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
