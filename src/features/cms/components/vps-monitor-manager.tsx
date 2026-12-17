"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell, ExternalLink, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  formatMonthlyUsd,
  formatOriginalPrice,
  formatProductSpecs,
  getRegionLabel,
} from "@fwqgo/core/vps-restock";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  deleteVpsMerchantAction,
  deleteVpsProductAction,
  saveVpsMerchantAction,
  saveVpsProductAction,
  triggerVpsProductCheckAction,
  type VpsMonitorAdminData,
} from "@/features/cms/actions/vps-monitor";

import {
  createEmptyProduct,
  EMPTY_MERCHANT,
  VpsMerchantForm,
  VpsProductForm,
  type MerchantFormState,
  type ProductFormState,
} from "./vps-monitor-forms";

export function VpsMonitorManager({ data }: { data: VpsMonitorAdminData }) {
  const router = useRouter();
  const [tab, setTab] = useState<"products" | "merchants">("products");
  const [isPending, startTransition] = useTransition();
  const [merchantForm, setMerchantForm] = useState<MerchantFormState | null>(
    null,
  );
  const [productForm, setProductForm] = useState<ProductFormState | null>(null);

  const handleSaveMerchant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantForm) return;
    startTransition(async () => {
      const res = await saveVpsMerchantAction({
        id: merchantForm.id,
        slug: merchantForm.slug,
        name: merchantForm.name,
        websiteUrl: merchantForm.websiteUrl || undefined,
        checkIntervalSeconds: Number(merchantForm.checkIntervalSeconds) || 180,
        outOfStockPattern: merchantForm.outOfStockPattern || undefined,
        inStockPattern: merchantForm.inStockPattern || undefined,
        enabled: merchantForm.enabled,
        sortOrder: Number(merchantForm.sortOrder) || 0,
      });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "商家配置已保存");
      setMerchantForm(null);
      router.refresh();
    });
  };

  const handleDeleteMerchant = (id: number, name: string) => {
    if (!window.confirm(`确定删除商家「${name}」及其全部监控套餐吗？`)) return;
    startTransition(async () => {
      const res = await deleteVpsMerchantAction({ id });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "已删除商家");
      router.refresh();
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm) return;
    startTransition(async () => {
      const res = await saveVpsProductAction({
        id: productForm.id,
        merchantId: Number(productForm.merchantId),
        name: productForm.name,
        regionCode: productForm.regionCode,
        location: productForm.location || undefined,
        lineTags: productForm.lineTags,
        cpuCores: productForm.cpuCores ? Number(productForm.cpuCores) : null,
        memoryMb: productForm.memoryMb ? Number(productForm.memoryMb) : null,
        diskGb: productForm.diskGb ? Number(productForm.diskGb) : null,
        trafficGb: productForm.trafficGb ? Number(productForm.trafficGb) : null,
        bandwidthMbps: productForm.bandwidthMbps
          ? Number(productForm.bandwidthMbps)
          : null,
        price: Number(productForm.price),
        currency: productForm.currency,
        billingCycle: productForm.billingCycle,
        checkUrl: productForm.checkUrl,
        purchaseUrl: productForm.purchaseUrl,
        enabled: productForm.enabled,
        sortOrder: Number(productForm.sortOrder) || 0,
      });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "监控套餐已保存");
      setProductForm(null);
      router.refresh();
    });
  };

  const handleDeleteProduct = (id: number, name: string) => {
    if (!window.confirm(`确定删除监控套餐「${name}」吗？`)) return;
    startTransition(async () => {
      const res = await deleteVpsProductAction({ id });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "已删除套餐");
      router.refresh();
    });
  };

  const handleCheckNow = (id: number) => {
    startTransition(async () => {
      const res = await triggerVpsProductCheckAction({ id });
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "检测完成");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs text-zinc-500">监控商家 / 套餐</p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            {data.merchants.length} / {data.products.length}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs text-zinc-500">活跃推送设备 / 订阅数</p>
          <p className="mt-1 text-xl font-bold text-zinc-900">
            {data.stats.activeDevices} / {data.stats.totalSubscriptions}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs text-zinc-500">近 7 天真实补货</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {data.stats.restockEvents7d} 次
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs text-zinc-500">Web Push VAPID</p>
          <p
            className={`mt-1 text-sm font-semibold ${
              data.stats.pushConfigured ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {data.stats.pushConfigured ? "已配置" : "未配置密钥"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors ${
              tab === "products"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            监控套餐（{data.products.length}）
          </button>
          <button
            type="button"
            onClick={() => setTab("merchants")}
            className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors ${
              tab === "merchants"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            商家配置（{data.merchants.length}）
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://vps.fwqgo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <Bell className="h-4 w-4 text-violet-600" />
            <span>打开 vps.fwqgo.com</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {tab === "merchants" ? (
            <button
              type="button"
              onClick={() => setMerchantForm({ ...EMPTY_MERCHANT })}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              <span>新增商家</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={data.merchants.length === 0}
              onClick={() =>
                setProductForm(createEmptyProduct(data.merchants[0]?.id))
              }
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>新增监控套餐</span>
            </button>
          )}
        </div>
      </div>

      {merchantForm && (
        <VpsMerchantForm
          form={merchantForm}
          isPending={isPending}
          onChange={setMerchantForm}
          onSubmit={handleSaveMerchant}
          onCancel={() => setMerchantForm(null)}
        />
      )}

      {productForm && (
        <VpsProductForm
          form={productForm}
          merchants={data.merchants}
          isPending={isPending}
          onChange={setProductForm}
          onSubmit={handleSaveProduct}
          onCancel={() => setProductForm(null)}
        />
      )}

      {tab === "merchants" ? (
        <div className="rounded-2xl border border-zinc-200 bg-white">
          <Table
            className="cms-mobile-sticky-actions min-w-[720px]"
            viewportLabel="VPS 监控商家列表"
            mobileLabels={["商家", "轮询间隔", "匹配规则", "状态", "操作"]}
          >
            <TableHeader>
              <TableRow>
                <TableHead>商家</TableHead>
                <TableHead>轮询间隔</TableHead>
                <TableHead>匹配规则</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.merchants.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="p-8 text-center text-zinc-500"
                  >
                    暂无商家，点击右上角「新增商家」开始配置。
                  </TableCell>
                </TableRow>
              ) : (
                data.merchants.map((merchant) => (
                  <TableRow key={merchant.id}>
                    <TableCell>
                      <p className="font-semibold text-zinc-900">
                        {merchant.name}
                      </p>
                      <p className="font-mono text-xs text-zinc-500">
                        {merchant.slug}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {merchant.checkIntervalSeconds}s
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600">
                      {merchant.outOfStockPattern || merchant.inStockPattern
                        ? "自定义正则"
                        : "默认 WHMCS 规则"}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          merchant.enabled
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {merchant.enabled ? "启用" : "停用"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setMerchantForm({
                              id: merchant.id,
                              slug: merchant.slug,
                              name: merchant.name,
                              websiteUrl: merchant.websiteUrl ?? "",
                              checkIntervalSeconds: String(
                                merchant.checkIntervalSeconds,
                              ),
                              outOfStockPattern:
                                merchant.outOfStockPattern ?? "",
                              inStockPattern: merchant.inStockPattern ?? "",
                              enabled: merchant.enabled,
                              sortOrder: String(merchant.sortOrder),
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>编辑</span>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleDeleteMerchant(merchant.id, merchant.name)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>删除</span>
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white">
          <Table
            className="cms-mobile-sticky-actions min-w-[860px]"
            viewportLabel="VPS 监控套餐列表"
            mobileLabels={[
              "商家 / 套餐",
              "地区与配置",
              "价格",
              "库存 / 检测",
              "操作",
            ]}
          >
            <TableHeader>
              <TableRow>
                <TableHead>商家 / 套餐</TableHead>
                <TableHead>地区与配置</TableHead>
                <TableHead>价格</TableHead>
                <TableHead>库存 / 检测</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.products.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="p-8 text-center text-zinc-500"
                  >
                    暂无监控套餐。先在「商家配置」添加商家，再点击「新增监控套餐」。
                  </TableCell>
                </TableRow>
              ) : (
                data.products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="align-top">
                      <p className="text-xs font-semibold text-violet-700">
                        {product.merchantName}
                      </p>
                      <p className="font-semibold text-zinc-900">
                        {product.name}
                      </p>
                      <p className="mt-0.5 break-all font-mono text-[11px] text-zinc-400">
                        {product.checkUrl}
                      </p>
                    </TableCell>
                    <TableCell className="align-top text-xs">
                      <p className="font-medium text-zinc-900">
                        {getRegionLabel(product.regionCode)}
                        {product.location ? ` · ${product.location}` : ""}
                      </p>
                      <p className="mt-0.5 font-mono text-zinc-600">
                        {formatProductSpecs(product)}
                      </p>
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs">
                      <p className="font-bold text-zinc-900">
                        {formatMonthlyUsd(product.monthlyPriceUsd)}
                      </p>
                      <p className="text-zinc-500">
                        {formatOriginalPrice(
                          product.price,
                          product.currency,
                          product.billingCycle,
                        )}
                      </p>
                    </TableCell>
                    <TableCell className="align-top text-xs">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                          product.stockStatus === "in_stock"
                            ? "bg-emerald-50 text-emerald-700"
                            : product.stockStatus === "out_of_stock"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {product.stockStatus === "in_stock"
                          ? "有货"
                          : product.stockStatus === "out_of_stock"
                            ? "缺货"
                            : "待检测"}
                      </span>
                      {!product.enabled && (
                        <span className="ml-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-500">
                          已停用
                        </span>
                      )}
                      {product.lastError && (
                        <p className="mt-1 break-words text-[11px] text-rose-600">
                          错误（连续 {product.consecutiveErrors} 次）：
                          {product.lastError}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleCheckNow(product.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 disabled:opacity-50"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>立即检测</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm({
                              id: product.id,
                              merchantId: String(product.merchantId),
                              name: product.name,
                              regionCode: product.regionCode,
                              location: product.location ?? "",
                              lineTags: product.lineTags,
                              cpuCores: product.cpuCores ?? "",
                              memoryMb: product.memoryMb
                                ? String(product.memoryMb)
                                : "",
                              diskGb: product.diskGb
                                ? String(product.diskGb)
                                : "",
                              trafficGb: product.trafficGb
                                ? String(product.trafficGb)
                                : "",
                              bandwidthMbps: product.bandwidthMbps
                                ? String(product.bandwidthMbps)
                                : "",
                              price: product.price,
                              currency: product.currency,
                              billingCycle: product.billingCycle,
                              checkUrl: product.checkUrl,
                              purchaseUrl: product.purchaseUrl,
                              enabled: product.enabled,
                              sortOrder: String(product.sortOrder),
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>编辑</span>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            handleDeleteProduct(product.id, product.name)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>删除</span>
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
