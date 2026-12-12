import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  Download,
  IndianRupee,
  Lock,
  LogOut,
  Package,
  QrCode,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getBrowserSupabase, isBrowserSupabaseConfigured } from "@/integrations/supabase/client";
import {
  ORDER_STATUSES,
  checkAdmin,
  getOrders,
  updateOrderStatus,
  uploadQr,
  type OrderStatus,
} from "@/lib/orders.functions";
import { compressImage } from "@/lib/images";
import { PRINT_COST, inr } from "@/lib/pricing";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin – For You" },
      { name: "description", content: "Private admin area." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  ssr: false,
  component: AdminPage,
});

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "New",
  paid: "Payment verified",
  printing: "Printing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const isNotAuthorized = (e: unknown) => e instanceof Error && e.message.includes("NOT_AUTHORIZED");

function AdminPage() {
  if (!isBrowserSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-xl font-bold">Admin is not configured</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then rebuild.
        </p>
      </div>
    );
  }
  return <AdminGate />;
}

function AdminGate() {
  const supabase = getBrowserSupabase();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  if (session === undefined)
    return <p className="py-24 text-center text-sm text-muted-foreground">Loading…</p>;
  if (!session) return <LoginForm />;
  return <AdminCheck key={session.user.id} />;
}

function LoginForm() {
  const supabase = getBrowserSupabase();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    },
    onError: (e) => {
      const code = (e as { code?: string }).code;
      if (code === "invalid_credentials") toast.error("Wrong email or password");
      else if (code === "email_not_confirmed")
        toast.error("This email is not confirmed yet in Supabase");
      else toast.error(`Could not sign in: ${e instanceof Error ? e.message : "unknown error"}`);
    },
  });
  return (
    <div className="mx-auto max-w-sm px-4 py-24">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate();
        }}
        className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm"
      >
        <Lock className="mx-auto h-10 w-10 text-primary" />
        <h1 className="text-center text-xl font-bold">Admin Login</h1>
        <div>
          <Label htmlFor="admin-email">Email</Label>
          <Input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="admin-password">Password</Label>
          <Input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}

function AdminCheck() {
  const supabase = getBrowserSupabase();
  const check = useServerFn(checkAdmin);
  const me = useQuery({ queryKey: ["admin-me"], queryFn: () => check(), retry: false });
  if (me.isLoading)
    return <p className="py-24 text-center text-sm text-muted-foreground">Checking access…</p>;
  if (me.isError) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-xl font-bold">
          {isNotAuthorized(me.error) ? "This account is not an admin" : "Could not check access"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isNotAuthorized(me.error)
            ? "Ask the shop owner to add your account to the admin list."
            : "Please try again in a moment."}
        </p>
        <Button className="mt-6" variant="outline" onClick={() => void supabase.auth.signOut()}>
          Sign out
        </Button>
      </div>
    );
  }
  return <Dashboard email={me.data?.email ?? ""} />;
}

async function downloadUrl(url: string, baseName: string) {
  const blob = await (await fetch(url)).blob();
  const ext = blob.type === "image/jpeg" ? "jpg" : blob.type === "image/webp" ? "webp" : "png";
  const a = document.createElement("a");
  const u = URL.createObjectURL(blob);
  a.href = u;
  a.download = `${baseName}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 30000);
}

function Dashboard({ email }: { email: string }) {
  const supabase = getBrowserSupabase();
  const qc = useQueryClient();
  const fetchOrders = useServerFn(getOrders);
  const saveStatus = useServerFn(updateOrderStatus);
  const saveQr = useServerFn(uploadQr);
  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: () => fetchOrders(),
    retry: false,
  });
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [term, setTerm] = useState("");

  const status = useMutation({
    mutationFn: (v: { id: string; status: OrderStatus }) => saveStatus({ data: v }),
    onSuccess: () => {
      toast.success("Order updated");
      void qc.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: () => toast.error("Could not update order"),
  });

  const list = useMemo(() => orders.data?.orders ?? [], [orders.data]);
  const visible = useMemo(() => {
    const q = term.trim().toLowerCase();
    return list.filter(
      (o) =>
        (filter === "all" || o.status === filter) &&
        (!q || `${o.id} ${o.name} ${o.phone} ${o.address}`.toLowerCase().includes(q)),
    );
  }, [list, filter, term]);

  if (orders.isError && isNotAuthorized(orders.error)) {
    void supabase.auth.signOut();
    return null;
  }

  const counted = list.filter((o) => o.status !== "cancelled");
  const shirts = counted.reduce((n, o) => n + o.shirtCount, 0);
  const sales = counted.reduce((n, o) => n + o.subtotal, 0);
  const gifts = counted.reduce((n, o) => n + o.gift, 0);
  const stats = [
    { icon: Package, label: "Orders (not cancelled)", value: String(counted.length) },
    { icon: Package, label: "Shirts sold", value: String(shirts) },
    { icon: IndianRupee, label: "Total Sales (shirts)", value: inr(sales) },
    {
      icon: TrendingUp,
      label: `Net Profit (after ${inr(PRINT_COST)} print/shirt)`,
      value: inr(sales - shirts * PRINT_COST),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Signed in as {email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border bg-card px-4 py-2 text-sm font-medium">
            <QrCode className="h-4 w-4" /> Replace UPI QR
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const image = await compressImage(f, { maxSize: 1200, type: "image/png" });
                  await saveQr({ data: { image } });
                  toast.success("QR code updated on checkout");
                } catch {
                  toast.error("Could not update QR");
                }
              }}
            />
          </label>
          <Button
            variant="outline"
            onClick={() => void orders.refetch()}
            disabled={orders.isFetching}
          >
            <RefreshCw className={`h-4 w-4 ${orders.isFetching ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ icon: I, label, value }) => (
          <div key={label} className="rounded-xl bg-ink p-4 text-ink-foreground">
            <I className="h-5 w-5 text-crown" />
            <p className="mt-2 text-2xl font-black">{value}</p>
            <p className="text-xs opacity-70">{label}</p>
          </div>
        ))}
      </div>
      {gifts > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          Surprise gift add-ons collected: {inr(gifts)}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search name, phone, address or order ID"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            aria-label="Search orders"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={filter}
          onChange={(e) => setFilter(e.target.value as OrderStatus | "all")}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="all">All statuses ({list.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]} ({list.filter((o) => o.status === s).length})
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 space-y-4">
        {orders.isLoading && <p className="text-muted-foreground">Loading orders…</p>}
        {orders.isError && !isNotAuthorized(orders.error) && (
          <p className="text-destructive">Could not load orders.</p>
        )}
        {orders.isSuccess && visible.length === 0 && (
          <p className="text-muted-foreground">No orders found.</p>
        )}
        {visible.map((o) => (
          <div key={o.id} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  #{o.id.slice(0, 8).toUpperCase()} ·{" "}
                  {new Date(o.createdAt).toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-lg font-bold">{o.name}</p>
                <a className="text-sm underline-offset-2 hover:underline" href={`tel:${o.phone}`}>
                  {o.phone}
                </a>
                <p className="mt-1 max-w-xl whitespace-pre-line text-sm text-muted-foreground">
                  {o.address}
                </p>
              </div>
              <div className="space-y-1 text-right text-sm">
                <p className="text-xl font-bold">{inr(o.total)}</p>
                <p>
                  Size: <b>{o.size}</b>
                </p>
                {o.gift > 0 && <p className="text-primary">+ Surprise gift</p>}
                <select
                  aria-label={`Status for order ${o.id.slice(0, 8)}`}
                  value={o.status}
                  disabled={status.isPending}
                  onChange={(e) =>
                    status.mutate({ id: o.id, status: e.target.value as OrderStatus })
                  }
                  className="h-8 rounded-md border bg-background px-2 text-xs font-semibold"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3 rounded-lg bg-secondary p-3 text-sm">
              <p>
                <span className="font-semibold">Payment:</span>{" "}
                {o.paymentMethod === "cod" ? "Cash on Delivery" : "UPI"}
              </p>
              {o.paymentMethod === "cod" ? (
                <p className="mt-1">
                  Collect <b>{inr(o.total)}</b> when the order is delivered.
                </p>
              ) : (
                <>
                  <p className="mt-1">
                    <span className="font-semibold">Transaction done by / previous UPI ID:</span>{" "}
                    {o.upiTxnId ?? "—"}
                  </p>
                  {o.screenshotUrl && (
                    <a
                      href={o.screenshotUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-2 inline-block"
                    >
                      <img
                        src={o.screenshotUrl}
                        alt="Payment screenshot"
                        className="h-28 rounded border object-cover"
                      />
                    </a>
                  )}
                </>
              )}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {o.items.map((it, n) => (
                <div key={n} className="flex items-center gap-3 rounded-lg border p-3">
                  {it.designUrl && (
                    <img
                      src={it.designUrl}
                      alt="Custom design"
                      className="h-16 w-16 rounded bg-muted object-contain"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{it.name}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {it.color} · {it.size} · Qty {it.qty}
                      {it.stitchElements
                        ? ` · ${it.stitchElements} element${it.stitchElements === 1 ? "" : "s"}`
                        : ""}
                    </p>
                    {it.designUrl && (
                      <Button
                        size="sm"
                        className="mt-2"
                        onClick={() =>
                          downloadUrl(
                            it.designUrl!,
                            `foryou-${o.id.slice(0, 8)}-design-${n + 1}`,
                          ).catch(() => toast.error("Download failed"))
                        }
                      >
                        <Download className="h-3.5 w-3.5" /> Download Design
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
