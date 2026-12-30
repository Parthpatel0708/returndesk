import type { Metadata } from "next";
import { RequestDetail } from "@/components/requests/request-detail";

export async function generateMetadata({ params }: PageProps<"/requests/[reference]">): Promise<Metadata> {
  return { title: (await params).reference };
}

export default async function RequestPage({ params }: PageProps<"/requests/[reference]">) {
  const { reference } = await params;
  return <RequestDetail reference={reference} />;
}
