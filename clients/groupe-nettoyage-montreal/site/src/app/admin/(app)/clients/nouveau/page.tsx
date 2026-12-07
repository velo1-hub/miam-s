import { requireSession } from "@/lib/ops/session";
import { Card, PageHeader } from "@/components/admin/ui";
import { ClientForm } from "@/components/admin/forms";

export default async function NewClient() {
  await requireSession(["owner", "manager"]);
  return (<><PageHeader back={{ href: "/admin/clients", label: "Clients" }} title="Nouveau client" sub="Une fiche par entreprise; les sites, ententes, factures et rapports s'y rattachent." /><Card><ClientForm withSite /></Card></>);
}
