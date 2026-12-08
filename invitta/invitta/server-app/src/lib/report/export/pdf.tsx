import path from "node:path";
import {
  Circle,
  Document,
  Font,
  Page,
  Path,
  renderToBuffer,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { FUNNEL_ORDER, type Report, type StatusKey } from "../compute";
import { formatGeneratedAt, SCOPE_LABEL, type ExportData } from "./prepare";

// Manrope, the dashboard's sans font (SIL OFL, static TTFs in assets/fonts). Covers ș ț ă î â and
// Ș Ț Ă Î Â; the built-in PDF fonts do not.
const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
Font.register({
  family: "Manrope",
  fonts: [
    { src: path.join(FONT_DIR, "Manrope-Regular.ttf"), fontWeight: 400 },
    { src: path.join(FONT_DIR, "Manrope-SemiBold.ttf"), fontWeight: 600 },
  ],
});
// Never hyphenate Romanian names and mentions with English rules.
Font.registerHyphenationCallback((word) => [word]);

/** Same colors as the dashboard (server-admin components/report/palette.ts and the .dash-ui theme). */
const C = {
  blue: "#2a78d6",
  orange: "#eb6834",
  aqua: "#1baf7a",
  track: "#cde2fb",
  noir: "#292724",
  ivory: "#F8F6F2",
  card: "#ffffff",
  secondary: "#e6ded0",
  muted: "#554f48",
  border: "#c4b6a2",
} as const;
const STATUS_COLOR: Record<StatusKey, string> = { da: C.blue, nu: C.orange, fara_raspuns: C.aqua };
const BAR = C.blue;

const pct = (p: number) => `${p.toLocaleString("ro-RO")}%`;

const s = StyleSheet.create({
  // No ligatures: "fi" stays two letters, so text copied or searched in the PDF reads correctly.
  page: { fontFamily: "Manrope", fontFeatureSettings: { liga: false }, fontSize: 9, color: C.noir, paddingTop: 36, paddingBottom: 48, paddingHorizontal: 36 },
  eyebrow: { fontSize: 7.5, letterSpacing: 2, textTransform: "uppercase", color: C.muted },
  title: { fontSize: 20, fontWeight: 600, marginTop: 4 },
  meta: { fontSize: 9, color: C.muted, marginTop: 4 },
  filters: { marginTop: 8, padding: 8, borderWidth: 1, borderColor: C.border, borderRadius: 3 },
  filterLine: { fontSize: 8.5, marginTop: 2 },
  kpis: { flexDirection: "row", gap: 6, marginTop: 18 },
  kpi: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 3, padding: 8, minHeight: 64 },
  kpiLabel: { fontSize: 6.5, letterSpacing: 0.8, textTransform: "uppercase", color: C.muted },
  kpiValue: { fontSize: 22, marginTop: 6 },
  grid: { flexDirection: "row", gap: 10, marginTop: 10 },
  box: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 3, padding: 12 },
  boxTitle: { fontSize: 7.5, letterSpacing: 1.5, textTransform: "uppercase", color: C.muted, marginBottom: 10 },
  barRow: { marginBottom: 8 },
  barHead: { flexDirection: "row", justifyContent: "space-between" },
  barNote: { fontSize: 7, color: C.muted },
  bar: { height: 7, marginTop: 3, borderTopRightRadius: 3, borderBottomRightRadius: 3, backgroundColor: BAR },
  note: { fontSize: 7, color: C.muted, marginTop: 6, lineHeight: 1.4 },
  footer: { position: "absolute", bottom: 20, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", fontSize: 7, color: C.muted },
  th: { fontSize: 7, letterSpacing: 1, textTransform: "uppercase", color: C.muted, fontWeight: 600 },
  tr: { flexDirection: "row", borderBottomWidth: 0.75, borderColor: C.border },
  cell: { paddingVertical: 6, paddingHorizontal: 6 },
});

/** Table columns: the same as the dashboard table and the Excel sheet. */
const COLS = [
  { label: "Nume", width: "24%" },
  { label: "Status RSVP", width: "15%" },
  { label: "Meniu ales", width: "13%" },
  { label: "+1 / Nr. participanți", width: "13%" },
  { label: "Mențiuni speciale", width: "35%" },
] as const;

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={s.box} wrap={false}>
      <Text style={s.boxTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Bars({ items }: { items: { key: string; label: string; value: number; note?: string }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <View>
      {items.map((i) => (
        <View key={i.key} style={s.barRow}>
          <View style={s.barHead}>
            <Text>
              {i.label}
              {i.note ? <Text style={s.barNote}>{`  ${i.note}`}</Text> : null}
            </Text>
            <Text style={{ fontWeight: 600 }}>{String(i.value)}</Text>
          </View>
          {/* A zero draws nothing, as on the dashboard. */}
          {i.value > 0 ? <View style={[s.bar, { width: `${(i.value / max) * 100}%` }]} /> : <View style={{ height: 7, marginTop: 3 }} />}
        </View>
      ))}
    </View>
  );
}

function Donut({ status, total }: { status: Report["status"]; total: number }) {
  const size = 104;
  const r = 38;
  const stroke = 16;
  const c = size / 2;
  const parts = status.filter((x) => x.count > 0);
  let angle = -Math.PI / 2;
  const at = (a: number) => `${(c + r * Math.cos(a)).toFixed(3)} ${(c + r * Math.sin(a)).toFixed(3)}`;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
      <View style={{ width: size, height: size }}>
        {total === 0 ? (
          <Svg width={size} height={size}>
            <Circle cx={c} cy={c} r={r} stroke={C.secondary} strokeWidth={stroke} fill="none" />
          </Svg>
        ) : (
          <Svg width={size} height={size}>
            {parts.length === 1 ? (
              <Circle cx={c} cy={c} r={r} stroke={STATUS_COLOR[parts[0].key]} strokeWidth={stroke} fill="none" />
            ) : (
              parts.map((p) => {
                const sweep = (p.count / total) * 2 * Math.PI;
                const from = angle;
                angle += sweep;
                return (
                  <Path
                    key={p.key}
                    d={`M ${at(from)} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${at(angle)}`}
                    stroke={STATUS_COLOR[p.key]}
                    strokeWidth={stroke}
                    fill="none"
                  />
                );
              })
            )}
          </Svg>
        )}
        <View style={{ position: "absolute", top: 0, left: 0, width: size, height: size, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 14, fontWeight: 600 }}>{String(total)}</Text>
          <Text style={{ fontSize: 7, color: C.muted }}>invitați</Text>
        </View>
      </View>
      <View style={{ flex: 1 }}>
        {status.map((x) => (
          <View key={x.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: STATUS_COLOR[x.key] }} />
              <Text>{x.label}</Text>
            </View>
            <Text>
              <Text style={{ fontWeight: 600 }}>{String(x.count)}</Text>
              <Text style={{ color: C.muted }}>{`  ${pct(x.percent)}`}</Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ResponseRate({ rate }: { rate: Report["responseRate"] }) {
  return (
    <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
        <Text style={{ fontSize: 22 }}>{pct(rate.percent)}</Text>
        <Text style={{ color: C.muted }}>
          {`${rate.responses} din ${rate.sent} ${rate.sent === 1 ? "invitație trimisă" : "invitații trimise"}`}
        </Text>
      </View>
      <View style={{ height: 8, marginTop: 8, borderRadius: 4, backgroundColor: C.track }}>
        {rate.percent > 0 ? (
          <View style={{ height: 8, borderRadius: 4, width: `${Math.min(100, rate.percent)}%`, backgroundColor: BAR }} />
        ) : null}
      </View>
      <Text style={s.note}>
        Linkul invitației se trimite manual, așa că „Invitații trimise” sunt deocamdată egale cu răspunsurile primite.
      </Text>
    </View>
  );
}

function Footer({ eventName }: { eventName: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>{`Raport RSVP · ${eventName}`}</Text>
      <Text render={({ pageNumber, totalPages }) => `Pagina ${pageNumber} din ${totalPages}`} />
    </View>
  );
}

function TableHeader() {
  return (
    <View style={[s.tr, { backgroundColor: C.secondary }]}>
      {COLS.map((col) => (
        <View key={col.label} style={[s.cell, { width: col.width }]}>
          <Text style={s.th}>{col.label}</Text>
        </View>
      ))}
    </View>
  );
}

function ReportPdf({ data }: { data: ExportData }) {
  const { report } = data;
  const labels = Object.fromEntries(report.funnel.map((f) => [f.key, f.label]));
  const funnel = report.funnel.map((f) => ({
    key: f.key,
    label: f.label,
    value: f.value,
    note: f.key === "attendees" ? "inclusiv însoțitorii" : undefined,
  }));
  const menus = report.menus.map((m) => ({ key: m.menu, label: m.label, value: m.portions }));

  return (
    <Document title={`Raport RSVP - ${data.eventName}`} author="Invitta" creator="Invitta" producer="Invitta" language="ro">
      {/* Page 1: header, KPI cards and the four charts. */}
      <Page size="A4" style={s.page}>
        <Text style={s.eyebrow}>Raport RSVP</Text>
        <Text style={s.title}>{data.eventName}</Text>
        <Text style={s.meta}>{`Generat la ${formatGeneratedAt(data.generatedAt)} · ${SCOPE_LABEL[data.filtered ? "filtered" : "all"]}`}</Text>
        {data.filtered ? (
          <View style={s.filters}>
            <Text style={[s.eyebrow, { fontSize: 7 }]}>Filtre aplicate</Text>
            {data.filterLines.map((line) => (
              <Text key={line} style={s.filterLine}>{line}</Text>
            ))}
          </View>
        ) : null}

        <View style={s.kpis} wrap={false}>
          {FUNNEL_ORDER.map((key) => {
            const accent = key === "attendees";
            return (
              <View key={key} style={[s.kpi, accent ? { backgroundColor: C.noir, borderColor: C.noir } : {}]}>
                <Text style={[s.kpiLabel, accent ? { color: C.ivory } : {}]}>{labels[key]}</Text>
                <Text style={[s.kpiValue, accent ? { color: C.ivory } : {}]}>{String(report.kpis[key])}</Text>
              </View>
            );
          })}
        </View>

        <View style={s.grid} wrap={false}>
          <Box title="Pâlnia confirmărilor">
            <Bars items={funnel} />
          </Box>
          <Box title="Status RSVP">
            <Donut status={report.status} total={report.kpis.totalGuests} />
          </Box>
        </View>
        <View style={s.grid} wrap={false}>
          <Box title="Porții pe tip de meniu">
            <Bars items={menus} />
            <Text style={s.note}>
              Doar participanții confirmați. Meniul unui grup se aplică tuturor membrilor; excepțiile apar în mențiunile speciale.
            </Text>
          </Box>
          <Box title="Rata de răspuns">
            <ResponseRate rate={report.responseRate} />
          </Box>
        </View>
        <Footer eventName={data.eventName} />
      </Page>

      {/* Guest table: rows never split across pages; title and column header repeat on every page. */}
      <Page size="A4" style={s.page}>
        <View fixed>
          <Text style={[s.boxTitle, { marginBottom: 6 }]}>{`Invitați (${report.rows.length})`}</Text>
          <TableHeader />
        </View>
        {report.rows.length === 0 ? (
          <Text style={{ marginTop: 12, color: C.muted }}>
            {data.filtered ? "Niciun invitat nu îndeplinește filtrele aplicate." : "Niciun invitat încă."}
          </Text>
        ) : (
          report.rows.map((r) => (
            <View key={r.id} style={s.tr} wrap={false}>
              <View style={[s.cell, { width: COLS[0].width }]}>
                <Text style={{ fontWeight: 600 }}>{r.name}</Text>
              </View>
              <View style={[s.cell, { width: COLS[1].width, flexDirection: "row", alignItems: "flex-start", gap: 4 }]}>
                <View style={{ width: 6, height: 6, marginTop: 2.5, borderRadius: 3, backgroundColor: STATUS_COLOR[r.status] }} />
                <Text>{r.statusLabel}</Text>
              </View>
              <View style={[s.cell, { width: COLS[2].width }]}>
                <Text style={{ color: C.muted }}>{r.menuLabel ?? "—"}</Text>
              </View>
              <View style={[s.cell, { width: COLS[3].width }]}>
                <Text>{r.attendees === null ? "—" : String(r.attendees)}</Text>
              </View>
              <View style={[s.cell, { width: COLS[4].width }]}>
                <Text style={{ color: C.muted }}>{r.mentions ?? "—"}</Text>
              </View>
            </View>
          ))
        )}
        <Footer eventName={data.eventName} />
      </Page>
    </Document>
  );
}

/** The RSVP report as a printable A4 PDF. */
export async function buildPdf(data: ExportData): Promise<Buffer> {
  return renderToBuffer(<ReportPdf data={data} />);
}
