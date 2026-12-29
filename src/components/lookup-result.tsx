import { Action, ActionPanel, Color, Icon, List, type Image } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { api } from "../lib/api";
import { links } from "../lib/links";
import { parseQuery, type Query } from "../lib/query";
import {
  addressRows,
  asnRows,
  domainRows,
  reservedRange,
  rowsText,
  subnetRows,
  type Row,
} from "../lib/rows";
import { COPY_ALL, COPY_JSON, Failure, FLAG, OPEN, RELOAD } from "../lib/ui";
import { GradeReport } from "./grade-report";

/** Errors show in the list, so usePromise's own toast would say the same thing twice. */
const quiet = { onError: () => {} };

export function LookupResult({ query }: { query: Query }) {
  switch (query.kind) {
    case "ip":
      return reservedRange(query.value) ? (
        <SubnetResult text={query.value} />
      ) : (
        <AddressResult ip={query.value} />
      );
    case "cidr":
      return <SubnetResult text={query.value} />;
    case "asn":
      return <AsnResult asn={query.value} />;
    case "domain":
      return <DomainResult domain={query.value} />;
  }
}

/** One address, or this computer's own when `ip` is left out. */
export function AddressResult({ ip }: { ip?: string }) {
  const { data, error, isLoading, revalidate } = usePromise(
    (address?: string) => (address ? api.ip(address) : api.me()),
    [ip],
    quiet,
  );
  return (
    <List isLoading={isLoading} navigationTitle={ip} searchBarPlaceholder="Filter details">
      {error && !isLoading ? (
        <Failure error={error} retry={revalidate} />
      ) : (
        data && (
          <Rows rows={addressRows(data)} url={links.ip(data.ip)} json={data} reload={revalidate} />
        )
      )}
    </List>
  );
}

/** Worked out on this computer: no request. */
function SubnetResult({ text }: { text: string }) {
  const rows = subnetRows(text);
  // A single private address: say what it is, not the maths of a range of one.
  const single = !text.includes("/");
  const shown = single
    ? [
        { id: "ip", label: "IP address", value: text },
        { id: "kind", label: "Kind", value: reservedRange(text) ?? "Public" },
      ]
    : rows;
  return (
    <List navigationTitle={text} searchBarPlaceholder="Filter details">
      <Rows rows={shown} url={links.subnet(text)} />
    </List>
  );
}

function AsnResult({ asn }: { asn: string }) {
  const { data, error, isLoading, revalidate } = usePromise(api.asn, [asn], quiet);
  return (
    <List isLoading={isLoading} navigationTitle={asn} searchBarPlaceholder="Filter details">
      {error && !isLoading ? (
        <Failure error={error} retry={revalidate} />
      ) : (
        data && (
          <Rows rows={asnRows(asn, data)} url={links.asn(asn)} json={data} reload={revalidate} />
        )
      )}
    </List>
  );
}

function DomainResult({ domain }: { domain: string }) {
  const { data, error, isLoading, revalidate } = usePromise(api.domain, [domain], quiet);
  return (
    <List isLoading={isLoading} navigationTitle={domain} searchBarPlaceholder="Filter details">
      {error && !isLoading ? (
        <Failure error={error} retry={revalidate} />
      ) : (
        data && (
          <Rows
            rows={domainRows(domain, data)}
            url={links.dns(domain)}
            json={data}
            reload={revalidate}
            extra={
              <Action.Push
                title="Grade Domain"
                icon={Icon.CheckCircle}
                shortcut={{ modifiers: ["cmd"], key: "g" }}
                target={<GradeReport domain={domain} />}
              />
            }
          />
        )
      )}
    </List>
  );
}

const ICONS: Record<string, Icon> = {
  "IP address": Icon.Globe,
  Address: Icon.Globe,
  Domain: Icon.Globe,
  "Privacy detection": Icon.Shield,
  Location: Icon.Pin,
  Network: Icon.Network,
  ASN: Icon.Network,
  Owner: Icon.Building,
  "Reverse DNS": Icon.Tag,
  Name: Icon.Tag,
  "Time zone": Icon.Clock,
  "Mail server": Icon.Envelope,
  "Abuse contact": Icon.Envelope,
  Nameserver: Icon.HardDrive,
  Registrar: Icon.Building,
  Registered: Icon.Calendar,
  Expires: Icon.Calendar,
  Country: Icon.Pin,
};

const iconFor = (row: Row): Image.ImageLike =>
  row.flag
    ? { source: Icon.ExclamationMark, tintColor: FLAG }
    : { source: ICONS[row.label] ?? Icon.Dot, tintColor: Color.SecondaryText };

interface RowsProps {
  rows: Row[];
  /** The page on dotquad.app with the full result. */
  url: string;
  /** What "Copy as JSON" copies. Left out for results worked out on this computer. */
  json?: unknown;
  reload?: () => void;
  extra?: React.ReactNode;
}

/** A result as rows. Return copies the value under the cursor. */
function Rows({ rows, url, json, reload, extra }: RowsProps) {
  return rows.map((row) => (
    <List.Item
      key={row.id}
      icon={iconFor(row)}
      title={row.value}
      subtitle={row.label}
      keywords={row.label.split(" ")}
      accessories={sourceNote(row.source)}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard title={`Copy ${titleCase(row.label)}`} content={row.value} />
          {row.lookUp && parseQuery(row.lookUp) && (
            <Action.Push
              title={`Look up ${row.lookUp}`}
              icon={Icon.MagnifyingGlass}
              target={<LookupResult query={parseQuery(row.lookUp)!} />}
            />
          )}
          {extra}
          <Action.OpenInBrowser title="Open on Dotquad" url={url} shortcut={OPEN} />
          <ActionPanel.Section>
            <Action.CopyToClipboard
              title="Copy All as Text"
              content={rowsText(rows)}
              shortcut={COPY_ALL}
            />
            {json !== undefined && (
              <Action.CopyToClipboard
                title="Copy as JSON"
                content={JSON.stringify(json, null, 2)}
                shortcut={COPY_JSON}
              />
            )}
          </ActionPanel.Section>
          {reload && (
            <Action
              title="Look up Again"
              icon={Icon.ArrowClockwise}
              shortcut={RELOAD}
              onAction={reload}
            />
          )}
        </ActionPanel>
      }
    />
  ));
}

const titleCase = (label: string) =>
  label.replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/\bOf\b/g, "of");

/** Where a value came from. Privacy detection lists five sources, too long for a row. */
function sourceNote(source: string | null | undefined): List.Item.Accessory[] {
  if (!source) return [];
  const [first, ...rest] = source.split(", ");
  const text = rest.length ? `${first} + ${rest.length} more` : first;
  return [{ text, tooltip: `Source: ${source}` }];
}
