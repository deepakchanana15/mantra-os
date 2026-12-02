import { apiFetch, ApiError } from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContactsExportControl } from "@/components/domain/contacts-export-control";
import { OrgSettingsForm } from "./org-settings-form";
import { MembersTab } from "./members-tab";
import { DeletionGrantsTab } from "./deletion-grants-tab";
import { CompaniesTab } from "./companies-tab";
import { CountriesTab } from "./countries-tab";
import { BrandsTab } from "./brands-tab";
import { WebsitesTab } from "./websites-tab";
import { IntegrationsTab } from "./integrations-tab";
import { LeadIntakeTab } from "./lead-intake-tab";
import { BrochuresTab } from "./brochures-tab";
import { WhatsAppTab } from "./whatsapp-tab";
import { MetaLeadsTab } from "./meta-leads-tab";

interface Organization {
  name: string;
  slug: string;
}

interface Member {
  id: string;
  user: { id: string; name: string; email: string };
  role: { key: string; name: string };
}

interface Grant {
  id: string;
  user: { id: string; name: string; email: string };
}

interface Currency {
  id: string;
  code: string;
}

interface Company {
  id: string;
  name: string;
  legalName: string | null;
  registrationNumber: string | null;
  taxId: string | null;
  address: string | null;
  bankDetails: string | null;
  phone: string | null;
  lutArn: string | null;
  baseCurrencyId: string | null;
  brochureUrl: string | null;
  brochureUrlEn: string | null;
  blogUrl: string | null;
  countries: { defaultLanguage: string | null }[];
}

interface Country {
  id: string;
  companyId: string;
  name: string;
  isoCode: string;
  currencyId: string | null;
  defaultLanguage: string | null;
  taxPercentage: string | null;
  enabled: boolean;
}

interface Brand {
  id: string;
  name: string;
  slug: string;
}

interface Website {
  id: string;
  countryId: string;
  brandId: string;
  domain: string | null;
  enabled: boolean;
}

interface Integration {
  id: string;
  channel: string;
  accountId: string;
  status: string;
  lastSyncedAt: string | null;
  lastError: string | null;
}

interface LeadIntakeKey {
  id: string;
  key: string;
  label: string;
  enabled: boolean;
  company: { name: string };
  createdAt: string;
}

interface WhatsAppPhoneNumber {
  id: string;
  phoneNumberId: string;
  displayPhoneNumber: string | null;
  label: string;
  enabled: boolean;
  company: { name: string } | null;
  createdAt: string;
}

interface MetaLeadPage {
  id: string;
  pageId: string;
  label: string;
  enabled: boolean;
  company: { name: string } | null;
  createdAt: string;
}

const WHATSAPP_WEBHOOK_URL = "https://mantra-os-api.vercel.app/v1/whatsapp/webhook";
const META_LEADS_WEBHOOK_URL = "https://mantra-os-api.vercel.app/v1/meta-leads/webhook";

/** apiFetch throws on non-2xx — used here to gracefully hide Owner/Admin-only tabs for everyone else, rather than showing a broken page. */
async function fetchOrNull<T>(path: string): Promise<T | null> {
  try {
    return await apiFetch<T>(path);
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) return null;
    throw err;
  }
}

export default async function SettingsPage() {
  const [
    org,
    members,
    grants,
    currencies,
    companies,
    countries,
    brands,
    websites,
    integrations,
    leadIntakeKeys,
    whatsappPhoneNumbers,
    metaLeadPages,
  ] = await Promise.all([
    apiFetch<Organization>("/v1/organizations/me"),
    fetchOrNull<Member[]>("/v1/members"),
    fetchOrNull<Grant[]>("/v1/deletion-grants"),
    fetchOrNull<Currency[]>("/v1/currencies"),
    fetchOrNull<Company[]>("/v1/companies"),
    fetchOrNull<Country[]>("/v1/countries"),
    fetchOrNull<Brand[]>("/v1/brands"),
    fetchOrNull<Website[]>("/v1/websites"),
    fetchOrNull<Integration[]>("/v1/marketing-integrations"),
    fetchOrNull<LeadIntakeKey[]>("/v1/lead-intake-keys"),
    fetchOrNull<WhatsAppPhoneNumber[]>("/v1/whatsapp-phone-numbers"),
    fetchOrNull<MetaLeadPage[]>("/v1/meta-lead-pages"),
  ]);
  const globalDomainAvailable = currencies && companies && countries && brands && websites;
  const exportCountries = countries
    ? [...new Map(countries.map((c) => [c.isoCode, { isoCode: c.isoCode, name: c.name }])).values()]
    : [];

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
        <ContactsExportControl countries={exportCountries} />
      </div>

      <Tabs defaultValue="organization">
        <TabsList>
          <TabsTrigger value="organization">Organization</TabsTrigger>
          {members && <TabsTrigger value="members">Members</TabsTrigger>}
          {grants && <TabsTrigger value="deletion">Deletion Access</TabsTrigger>}
          {globalDomainAvailable && <TabsTrigger value="companies">Companies</TabsTrigger>}
          {globalDomainAvailable && <TabsTrigger value="countries">Countries</TabsTrigger>}
          {globalDomainAvailable && <TabsTrigger value="brands">Brands</TabsTrigger>}
          {globalDomainAvailable && <TabsTrigger value="websites">Websites</TabsTrigger>}
          {integrations && <TabsTrigger value="integrations">Integrations</TabsTrigger>}
          {leadIntakeKeys && companies && <TabsTrigger value="lead-intake">Lead Intake</TabsTrigger>}
          {companies && currencies && <TabsTrigger value="brochures">Brochures</TabsTrigger>}
          {whatsappPhoneNumbers && companies && <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>}
          {metaLeadPages && companies && <TabsTrigger value="meta-leads">Meta Leads</TabsTrigger>}
        </TabsList>

        <TabsContent value="organization">
          <OrgSettingsForm initialName={org.name} initialSlug={org.slug} />
        </TabsContent>

        {companies && currencies && (
          <TabsContent value="brochures">
            <BrochuresTab companies={companies} currencies={currencies} />
          </TabsContent>
        )}

        {members && (
          <TabsContent value="members">
            <MembersTab members={members} />
          </TabsContent>
        )}

        {grants && (
          <TabsContent value="deletion">
            <DeletionGrantsTab grants={grants} members={members ?? []} />
          </TabsContent>
        )}

        {globalDomainAvailable && (
          <>
            <TabsContent value="companies">
              <CompaniesTab companies={companies} currencies={currencies} />
            </TabsContent>
            <TabsContent value="countries">
              <CountriesTab countries={countries} companies={companies} currencies={currencies} />
            </TabsContent>
            <TabsContent value="brands">
              <BrandsTab brands={brands} />
            </TabsContent>
            <TabsContent value="websites">
              <WebsitesTab websites={websites} countries={countries} brands={brands} />
            </TabsContent>
          </>
        )}

        {integrations && (
          <TabsContent value="integrations">
            <IntegrationsTab integrations={integrations} />
          </TabsContent>
        )}

        {leadIntakeKeys && companies && (
          <TabsContent value="lead-intake">
            <LeadIntakeTab keys={leadIntakeKeys} companies={companies} />
          </TabsContent>
        )}

        {whatsappPhoneNumbers && companies && (
          <TabsContent value="whatsapp">
            <WhatsAppTab phoneNumbers={whatsappPhoneNumbers} companies={companies} webhookUrl={WHATSAPP_WEBHOOK_URL} />
          </TabsContent>
        )}

        {metaLeadPages && companies && (
          <TabsContent value="meta-leads">
            <MetaLeadsTab pages={metaLeadPages} companies={companies} webhookUrl={META_LEADS_WEBHOOK_URL} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
