"use client";

import {
  VPS_BILLING_CYCLES,
  VPS_CURRENCIES,
  VPS_LINE_TAGS,
  VPS_REGIONS,
} from "@fwqgo/core/vps-restock";
import type { VpsMonitorAdminData } from "@/features/cms/actions/vps-monitor";

export interface MerchantFormState {
  id?: number;
  slug: string;
  name: string;
  websiteUrl: string;
  checkIntervalSeconds: string;
  outOfStockPattern: string;
  inStockPattern: string;
  enabled: boolean;
  sortOrder: string;
}

export interface ProductFormState {
  id?: number;
  merchantId: string;
  name: string;
  regionCode: string;
  location: string;
  lineTags: string[];
  cpuCores: string;
  memoryMb: string;
  diskGb: string;
  trafficGb: string;
  bandwidthMbps: string;
  price: string;
  currency: string;
  billingCycle: string;
  checkUrl: string;
  purchaseUrl: string;
  enabled: boolean;
  sortOrder: string;
}

export const EMPTY_MERCHANT: MerchantFormState = {
  slug: "",
  name: "",
  websiteUrl: "",
  checkIntervalSeconds: "180",
  outOfStockPattern: "",
  inStockPattern: "",
  enabled: true,
  sortOrder: "0",
};

export function createEmptyProduct(defaultMerchantId?: number): ProductFormState {
  return {
    merchantId: defaultMerchantId ? String(defaultMerchantId) : "",
    name: "",
    regionCode: "US",
    location: "",
    lineTags: [],
    cpuCores: "1",
    memoryMb: "1024",
    diskGb: "20",
    trafficGb: "1000",
    bandwidthMbps: "1000",
    price: "9.99",
    currency: "USD",
    billingCycle: "monthly",
    checkUrl: "",
    purchaseUrl: "",
    enabled: true,
    sortOrder: "0",
  };
}

export function VpsMerchantForm({
  form,
  isPending,
  onChange,
  onSubmit,
  onCancel,
}: {
  form: MerchantFormState;
  isPending: boolean;
  onChange: (next: MerchantFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-zinc-900">
        {form.id ? "编辑商家" : "新增商家"}
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">商家名称 *</span>
          <input
            required
            value={form.name}
            onChange={(e) => onChange({ ...form, name: e.target.value })}
            placeholder="例如 DMIT、搬瓦工"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">商家标识 slug *</span>
          <input
            required
            value={form.slug}
            onChange={(e) => onChange({ ...form, slug: e.target.value })}
            placeholder="例如 dmit、bandwagonhost"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">轮询间隔（秒）</span>
          <input
            type="number"
            min={30}
            max={86400}
            value={form.checkIntervalSeconds}
            onChange={(e) =>
              onChange({ ...form, checkIntervalSeconds: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-zinc-700">商家官网 URL</span>
          <input
            type="url"
            value={form.websiteUrl}
            onChange={(e) => onChange({ ...form, websiteUrl: e.target.value })}
            placeholder="https://..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">排序值</span>
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => onChange({ ...form, sortOrder: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm md:col-span-3">
          <span className="font-medium text-zinc-700">
            自定义缺货正则（可选，留空默认匹配 WHMCS 常见缺货文案）
          </span>
          <input
            value={form.outOfStockPattern}
            onChange={(e) =>
              onChange({ ...form, outOfStockPattern: e.target.value })
            }
            placeholder="例如 out of stock|sold out|暂无库存"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label className="space-y-1 text-sm md:col-span-3">
          <span className="font-medium text-zinc-700">
            自定义有货正则（可选，填写后页面必须命中才算有货）
          </span>
          <input
            value={form.inStockPattern}
            onChange={(e) =>
              onChange({ ...form, inStockPattern: e.target.value })
            }
            placeholder="例如 Order Now|立即购买"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
      </div>
      <label className="inline-flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.enabled}
          onChange={(e) => onChange({ ...form, enabled: e.target.checked })}
        />
        <span>启用监控</span>
      </label>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          保存商家
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          取消
        </button>
      </div>
    </form>
  );
}

export function VpsProductForm({
  form,
  merchants,
  isPending,
  onChange,
  onSubmit,
  onCancel,
}: {
  form: ProductFormState;
  merchants: VpsMonitorAdminData["merchants"];
  isPending: boolean;
  onChange: (next: ProductFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}) {
  const toggleLineTag = (tag: string) => {
    const exists = form.lineTags.includes(tag);
    onChange({
      ...form,
      lineTags: exists
        ? form.lineTags.filter((t) => t !== tag)
        : [...form.lineTags, tag],
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-zinc-900">
        {form.id ? "编辑监控套餐" : "新增监控套餐"}
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">所属商家 *</span>
          <select
            required
            value={form.merchantId}
            onChange={(e) => onChange({ ...form, merchantId: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">请选择商家</option>
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-zinc-700">套餐名称 *</span>
          <input
            required
            value={form.name}
            onChange={(e) => onChange({ ...form, name: e.target.value })}
            placeholder="例如 LAX.Pro.WEE"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">地区 *</span>
          <select
            value={form.regionCode}
            onChange={(e) => onChange({ ...form, regionCode: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            {VPS_REGIONS.map((region) => (
              <option key={region.code} value={region.code}>
                {region.zh}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">城市/机房（可选）</span>
          <input
            value={form.location}
            onChange={(e) => onChange({ ...form, location: e.target.value })}
            placeholder="例如 洛杉矶、东京"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">排序值</span>
          <input
            type="number"
            value={form.sortOrder}
            onChange={(e) => onChange({ ...form, sortOrder: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">CPU 核数</span>
          <input
            type="number"
            step="0.5"
            value={form.cpuCores}
            onChange={(e) => onChange({ ...form, cpuCores: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">内存（MB）</span>
          <input
            type="number"
            value={form.memoryMb}
            onChange={(e) => onChange({ ...form, memoryMb: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">硬盘（GB）</span>
          <input
            type="number"
            value={form.diskGb}
            onChange={(e) => onChange({ ...form, diskGb: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">月流量（GB）</span>
          <input
            type="number"
            value={form.trafficGb}
            onChange={(e) => onChange({ ...form, trafficGb: e.target.value })}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">带宽（Mbps）</span>
          <input
            type="number"
            value={form.bandwidthMbps}
            onChange={(e) =>
              onChange({ ...form, bandwidthMbps: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
          />
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">价格 *</span>
            <input
              required
              type="number"
              step="0.01"
              value={form.price}
              onChange={(e) => onChange({ ...form, price: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-2 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">币种</span>
            <select
              value={form.currency}
              onChange={(e) => onChange({ ...form, currency: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-2 py-2 text-sm"
            >
              {VPS_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-zinc-700">周期</span>
            <select
              value={form.billingCycle}
              onChange={(e) =>
                onChange({ ...form, billingCycle: e.target.value })
              }
              className="w-full rounded-lg border border-zinc-300 bg-white px-2 py-2 text-sm"
            >
              {VPS_BILLING_CYCLES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="space-y-1 text-sm md:col-span-3">
          <span className="font-medium text-zinc-700">
            库存检测 URL（后台定时抓取的官网购物车/产品页地址）*
          </span>
          <input
            required
            type="url"
            value={form.checkUrl}
            onChange={(e) => onChange({ ...form, checkUrl: e.target.value })}
            placeholder="https://.../cart.php?a=add&pid=..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
        <label className="space-y-1 text-sm md:col-span-3">
          <span className="font-medium text-zinc-700">
            购买跳转 URL（可填返利链接）*
          </span>
          <input
            required
            type="url"
            value={form.purchaseUrl}
            onChange={(e) => onChange({ ...form, purchaseUrl: e.target.value })}
            placeholder="https://..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-zinc-700">线路标签</p>
        <div className="flex flex-wrap gap-1.5">
          {VPS_LINE_TAGS.map((tag) => {
            const active = form.lineTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleLineTag(tag)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  active
                    ? "border-violet-600 bg-violet-50 text-violet-700"
                    : "border-zinc-200 bg-white text-zinc-600"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.enabled}
          onChange={(e) => onChange({ ...form, enabled: e.target.checked })}
        />
        <span>启用监控</span>
      </label>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          保存套餐
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          取消
        </button>
      </div>
    </form>
  );
}
