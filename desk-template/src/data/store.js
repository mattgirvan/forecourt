import { create } from "zustand";
import { tenant } from "../tenant";
import { parseWorkbook, upsertByVin } from "./ingest";
import { supabase } from "./supabase";
import { ALL, filterBySite, firstSiteCode } from "./sites";

const empty = { deals: [], stock: [], briefs: [] };

/**
 * Columns the desk reads from orders. Never "*": since 0009 clients cannot read
 * orders.gp, so select("*") fails. GP comes from order_gp, whose RLS only
 * returns rows to roles the dealer lets see GP.
 */
export const ORDER_COLUMNS =
  "id, customer_name, customer_email, vehicle, colour, vin, car_type, customer_type, site, stage_index, locator_index, month_end, handover_date, confirmed, missing, created_at";

/** 0009 not applied yet on this desk (no order_gp table). */
function noGpTable(err) {
  return Boolean(err) && (err.code === "42P01" || err.code === "PGRST205" || /order_gp/.test(String(err.message || "")));
}

async function loadGpMap() {
  const { data, error } = await supabase.from("order_gp").select("order_id, gp");
  if (!error) return new Map((data || []).map((r) => [r.order_id, r.gp]));
  if (!noGpTable(error)) return new Map();
  // Legacy desk before 0009: the old column. The screen still hides it by role.
  const old = await supabase.from("orders").select("id, gp");
  return new Map((old.data || []).map((r) => [r.id, r.gp]));
}

function sample(site) {
  return {
    deals: [
      {
        id: "ORD-1000",
        customer: "Sample customer",
        customerEmail: "sample@example.invalid",
        vehicle: "Sample vehicle",
        colour: "White",
        vin: "TEST0000000000001",
        type: "New",
        customerType: "Finance",
        site,
        stageIndex: 1,
        locatorIndex: 2,
        gp: 1500,
        monthEnd: true,
        handover: null,
        confirmed: false,
        missing: ["V5"],
      },
    ],
    stock: [
      {
        id: "STK-SAMPLE",
        vehicle: "Sample vehicle",
        colour: "White",
        vin: "TEST0000000000001",
        type: "New",
        site,
        keys: "Cabinet A",
        days: 2,
        price: 28995,
        miles: 12,
        missing: false,
        matchedDealId: "ORD-1000",
      },
    ],
    briefs: [],
  };
}

export const useDesk = create((set, get) => ({
  ...empty,
  ready: false,
  error: null,
  selectedDealId: null,
  siteAccess: null,
  sitePick: ALL,

  setSiteAccess(siteAccess) {
    set((s) => ({
      siteAccess,
      sitePick: siteAccess?.sites?.some((x) => x.code === s.sitePick) ? s.sitePick : ALL,
    }));
  },
  setSitePick(sitePick) {
    set({ sitePick: sitePick || ALL });
  },

  async boot() {
    const site = firstSiteCode(tenant.sites);
    if (supabase) {
      try {
        const [{ data: deals, error: dErr }, { data: stock, error: sErr }, gpMap] = await Promise.all([
          supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }),
          supabase.from("stock").select("*").order("created_at", { ascending: false }),
          loadGpMap(),
        ]);
        if (dErr) throw dErr;
        if (sErr) throw sErr;
        const mapped = (deals || []).map((r) => fromOrderRow(r, gpMap));
        set({
          deals: mapped,
          stock: (stock || []).map(fromStockRow),
          briefs: [],
          selectedDealId: mapped[0]?.id ?? null,
          ready: true,
        });
        return;
      } catch (err) {
        set({ error: String(err.message || err), ready: true });
        return;
      }
    }
    const seed = tenant.seedDemo ? (tenant.demo ? { ...empty, ...tenant.demo } : sample(site)) : empty;
    set({ ...seed, selectedDealId: seed.deals[0]?.id ?? null, ready: true });
  },

  selectDeal(id) {
    set({ selectedDealId: id });
  },

  async setGp(id, gp) {
    const before = get().deals.find((d) => d.id === id);
    set((s) => ({
      deals: s.deals.map((d) =>
        d.id === id
          ? {
              ...d,
              gp,
              missing:
                gp == null
                  ? Array.from(new Set([...d.missing.filter((m) => m !== "GP"), "GP"]))
                  : d.missing.filter((m) => m !== "GP"),
            }
          : d,
      ),
    }));
    if (!supabase) return true;
    let { error } = await supabase.from("order_gp").upsert({ order_id: id, gp }, { onConflict: "order_id" });
    if (noGpTable(error)) {
      ({ error } = await supabase.from("orders").update({ gp, last_updated: new Date().toISOString() }).eq("id", id));
    }
    if (error && before) {
      set((s) => ({ deals: s.deals.map((d) => (d.id === id ? before : d)) }));
      return false;
    }
    return !error;
  },

  async setLocator(id, index) {
    set((s) => ({
      deals: s.deals.map((d) => (d.id === id ? { ...d, locatorIndex: index } : d)),
    }));
    if (supabase) {
      await supabase
        .from("orders")
        .update({ locator_index: index, last_updated: new Date().toISOString() })
        .eq("id", id);
    }
  },

  async setStage(id, index) {
    set((s) => ({
      deals: s.deals.map((d) => (d.id === id ? { ...d, stageIndex: index } : d)),
    }));
    if (supabase) {
      await supabase
        .from("orders")
        .update({ stage_index: index, last_updated: new Date().toISOString() })
        .eq("id", id);
    }
  },

  async toggleMonthEnd(id) {
    const deal = get().deals.find((d) => d.id === id);
    if (!deal) return;
    const next = !deal.monthEnd;
    set((s) => ({
      deals: s.deals.map((d) => (d.id === id ? { ...d, monthEnd: next } : d)),
    }));
    if (supabase) await supabase.from("orders").update({ month_end: next }).eq("id", id);
  },

  async ingestFile(file) {
    const buf = await file.arrayBuffer();
    const rows = parseWorkbook(buf);
    // New rows land on the picked site, or the person's only site.
    const { sitePick, siteAccess } = get();
    const site =
      (sitePick !== ALL && sitePick) || (siteAccess?.sites?.length === 1 && siteAccess.sites[0].code) || siteAccess?.sites?.[0]?.code || "Main";
    const stock = upsertByVin(get().stock, rows, site);
    set({ stock });
    if (supabase) {
      for (const row of stock) {
        await supabase.from("stock").upsert(
          {
            id: row.id,
            vin: row.vin,
            vehicle: row.vehicle,
            colour: row.colour,
            car_type: row.type,
            site: row.site,
            keys: row.keys,
            days_on_site: row.days,
            price: row.price,
            miles: row.miles,
            missing: row.missing,
          },
          { onConflict: "vin" },
        );
      }
    }
    return rows.length;
  },
}));

function fromOrderRow(r, gpMap) {
  return {
    id: r.id,
    customer: r.customer_name,
    customerEmail: r.customer_email,
    vehicle: r.vehicle,
    colour: r.colour,
    vin: r.vin,
    type: r.car_type,
    customerType: r.customer_type,
    site: r.site || firstSiteCode(tenant.sites),
    stageIndex: r.stage_index ?? 0,
    locatorIndex: r.locator_index ?? 0,
    gp: gpMap?.has(r.id) ? gpMap.get(r.id) : null,
    monthEnd: Boolean(r.month_end),
    handover: r.handover_date,
    confirmed: Boolean(r.confirmed),
    missing: Array.isArray(r.missing) ? r.missing : [],
  };
}

function fromStockRow(r) {
  return {
    id: r.id,
    vehicle: r.vehicle,
    colour: r.colour,
    vin: r.vin,
    type: r.car_type,
    site: r.site,
    keys: r.keys,
    days: r.days_on_site,
    price: Number(r.price) || 0,
    miles: r.miles,
    missing: Boolean(r.missing),
    matchedDealId: r.matched_deal_id,
  };
}

/** Deals or stock for the sites this person can see and the current pick. */
export function useSiteRows(key) {
  const rows = useDesk((s) => s[key]);
  const access = useDesk((s) => s.siteAccess);
  const pick = useDesk((s) => s.sitePick);
  return filterBySite(rows, access, pick);
}
