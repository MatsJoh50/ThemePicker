import ThemePicker from "@/components/ThemePicker";
import { parseShare, type Query } from "@/lib/share";

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  // Parsed on the server, so a shared link renders in the right colours straight away.
  return <ThemePicker initial={parseShare(await searchParams)} />;
}
