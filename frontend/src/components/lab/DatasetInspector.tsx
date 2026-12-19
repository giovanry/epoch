"use client";

import React, { useEffect, useState } from "react";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import {
  inspectDataset,
  type DatasetColumnStats,
  type DatasetInspectResponse,
} from "@/lib/kernelClient";

const FALLBACK_DATASETS: Record<string, DatasetInspectResponse> = {
  linear_housing: {
    dataset_id: "linear_housing",
    total_rows: 20,
    total_columns: 5,
    missing_percentage: 3.0,
    columns: [
      {
        name: "area_m2",
        dtype: "int64",
        is_numeric: true,
        missing_count: 0,
        mean: 79.85,
        std: 26.1,
        min: 41,
        max: 130,
        histogram: [
          { bin_label: "41-50", count: 3 },
          { bin_label: "50-59", count: 2 },
          { bin_label: "59-68", count: 3 },
          { bin_label: "68-77", count: 1 },
          { bin_label: "77-86", count: 3 },
          { bin_label: "86-95", count: 2 },
          { bin_label: "95-104", count: 2 },
          { bin_label: "104-113", count: 1 },
          { bin_label: "113-122", count: 2 },
          { bin_label: "122-130", count: 1 },
        ],
      },
      {
        name: "bedrooms",
        dtype: "int64",
        is_numeric: true,
        missing_count: 0,
        mean: 2.85,
        std: 1.06,
        min: 1,
        max: 5,
        histogram: [
          { bin_label: "1.0-1.4", count: 2 },
          { bin_label: "1.4-1.8", count: 0 },
          { bin_label: "1.8-2.2", count: 6 },
          { bin_label: "2.2-2.6", count: 0 },
          { bin_label: "2.6-3.0", count: 6 },
          { bin_label: "3.0-3.4", count: 0 },
          { bin_label: "3.4-3.8", count: 0 },
          { bin_label: "3.8-4.2", count: 5 },
          { bin_label: "4.2-4.6", count: 0 },
          { bin_label: "4.6-5.0", count: 1 },
        ],
      },
      {
        name: "distance_km",
        dtype: "float64",
        is_numeric: true,
        missing_count: 2,
        mean: 5.44,
        std: 2.94,
        min: 1.9,
        max: 11.5,
        histogram: [
          { bin_label: "1.9-2.9", count: 3 },
          { bin_label: "2.9-3.8", count: 3 },
          { bin_label: "3.8-4.8", count: 3 },
          { bin_label: "4.8-5.7", count: 2 },
          { bin_label: "5.7-6.7", count: 1 },
          { bin_label: "6.7-7.7", count: 1 },
          { bin_label: "7.7-8.6", count: 1 },
          { bin_label: "8.6-9.6", count: 1 },
          { bin_label: "9.6-10.5", count: 1 },
          { bin_label: "10.5-11.5", count: 2 },
        ],
      },
      {
        name: "age_years",
        dtype: "float64",
        is_numeric: true,
        missing_count: 1,
        mean: 9.89,
        std: 6.82,
        min: 1,
        max: 24,
        histogram: [
          { bin_label: "1-3", count: 3 },
          { bin_label: "3-6", count: 2 },
          { bin_label: "6-8", count: 4 },
          { bin_label: "8-10", count: 2 },
          { bin_label: "10-12", count: 2 },
          { bin_label: "12-15", count: 2 },
          { bin_label: "15-17", count: 1 },
          { bin_label: "17-19", count: 1 },
          { bin_label: "19-22", count: 1 },
          { bin_label: "22-24", count: 1 },
        ],
      },
      {
        name: "price_k",
        dtype: "int64",
        is_numeric: true,
        missing_count: 0,
        mean: 349.45,
        std: 136.4,
        min: 152,
        max: 625,
        histogram: [
          { bin_label: "152-199", count: 3 },
          { bin_label: "199-247", count: 3 },
          { bin_label: "247-294", count: 1 },
          { bin_label: "294-341", count: 1 },
          { bin_label: "341-389", count: 4 },
          { bin_label: "389-436", count: 2 },
          { bin_label: "436-483", count: 2 },
          { bin_label: "483-530", count: 1 },
          { bin_label: "530-578", count: 2 },
          { bin_label: "578-625", count: 1 },
        ],
      },
    ],
    preview_rows: [
      { area_m2: 48, bedrooms: 2, distance_km: 8.4, age_years: 14, price_k: 195 },
      { area_m2: 55, bedrooms: 2, distance_km: 6.2, age_years: 10, price_k: 235 },
      { area_m2: 68, bedrooms: 3, distance_km: 5.1, age_years: 8, price_k: 298 },
      { area_m2: 74, bedrooms: 3, distance_km: 4.0, age_years: 5, price_k: 342 },
      { area_m2: 82, bedrooms: 3, distance_km: null, age_years: 12, price_k: 355 },
    ],
  },
  classification_credit: {
    dataset_id: "classification_credit",
    total_rows: 20,
    total_columns: 5,
    missing_percentage: 2.0,
    columns: [
      {
        name: "income_k",
        dtype: "int64",
        is_numeric: true,
        missing_count: 0,
        mean: 60.4,
        std: 23.1,
        min: 29,
        max: 110,
        histogram: [
          { bin_label: "29-37", count: 3 },
          { bin_label: "37-45", count: 3 },
          { bin_label: "45-53", count: 3 },
          { bin_label: "53-61", count: 2 },
          { bin_label: "61-69", count: 2 },
          { bin_label: "69-77", count: 2 },
          { bin_label: "77-85", count: 1 },
          { bin_label: "85-94", count: 1 },
          { bin_label: "94-102", count: 2 },
          { bin_label: "102-110", count: 1 },
        ],
      },
      {
        name: "debt_ratio",
        dtype: "float64",
        is_numeric: true,
        missing_count: 0,
        mean: 0.35,
        std: 0.16,
        min: 0.12,
        max: 0.64,
        histogram: [
          { bin_label: "0.1-0.2", count: 4 },
          { bin_label: "0.2-0.2", count: 3 },
          { bin_label: "0.2-0.3", count: 2 },
          { bin_label: "0.3-0.3", count: 2 },
          { bin_label: "0.3-0.4", count: 1 },
          { bin_label: "0.4-0.4", count: 1 },
          { bin_label: "0.4-0.5", count: 2 },
          { bin_label: "0.5-0.5", count: 2 },
          { bin_label: "0.5-0.6", count: 1 },
          { bin_label: "0.6-0.6", count: 2 },
        ],
      },
      {
        name: "utilization",
        dtype: "float64",
        is_numeric: true,
        missing_count: 2,
        mean: 0.51,
        std: 0.26,
        min: 0.14,
        max: 0.91,
        histogram: [
          { bin_label: "0.1-0.2", count: 3 },
          { bin_label: "0.2-0.3", count: 2 },
          { bin_label: "0.3-0.4", count: 2 },
          { bin_label: "0.4-0.5", count: 2 },
          { bin_label: "0.5-0.6", count: 2 },
          { bin_label: "0.6-0.7", count: 1 },
          { bin_label: "0.7-0.8", count: 2 },
          { bin_label: "0.8-0.9", count: 2 },
          { bin_label: "0.9-0.9", count: 2 },
          { bin_label: "0.9-1.0", count: 0 },
        ],
      },
      { name: "late_payments", dtype: "int64", is_numeric: true, missing_count: 0, mean: 1.35, std: 1.46, min: 0, max: 5 },
      { name: "defaulted", dtype: "int64", is_numeric: true, missing_count: 0, mean: 0.5, std: 0.5, min: 0, max: 1 },
    ],
    preview_rows: [
      { income_k: 42, debt_ratio: 0.48, utilization: 0.78, late_payments: 2, defaulted: 1 },
      { income_k: 68, debt_ratio: 0.22, utilization: 0.31, late_payments: 0, defaulted: 0 },
      { income_k: 95, debt_ratio: 0.15, utilization: 0.18, late_payments: 0, defaulted: 0 },
      { income_k: 34, debt_ratio: 0.61, utilization: 0.89, late_payments: 3, defaulted: 1 },
      { income_k: 54, debt_ratio: 0.34, utilization: 0.52, late_payments: 1, defaulted: 0 },
    ],
  },
  uciml_iris: {
    dataset_id: "uciml_iris",
    total_rows: 150,
    total_columns: 5,
    missing_percentage: 0.0,
    columns: [
      {
        name: "sepal_length",
        dtype: "float64",
        is_numeric: true,
        missing_count: 0,
        mean: 5.84,
        std: 0.83,
        min: 4.3,
        max: 7.9,
        histogram: [
          { bin_label: "4.3-4.7", count: 9 },
          { bin_label: "4.7-5.0", count: 23 },
          { bin_label: "5.0-5.4", count: 14 },
          { bin_label: "5.4-5.7", count: 27 },
          { bin_label: "5.7-6.1", count: 16 },
          { bin_label: "6.1-6.5", count: 26 },
          { bin_label: "6.5-6.8", count: 18 },
          { bin_label: "6.8-7.2", count: 6 },
          { bin_label: "7.2-7.5", count: 5 },
          { bin_label: "7.5-7.9", count: 6 },
        ],
      },
      { name: "sepal_width", dtype: "float64", is_numeric: true, missing_count: 0, mean: 3.05, std: 0.43, min: 2.0, max: 4.4 },
      { name: "petal_length", dtype: "float64", is_numeric: true, missing_count: 0, mean: 3.76, std: 1.76, min: 1.0, max: 6.9 },
      { name: "petal_width", dtype: "float64", is_numeric: true, missing_count: 0, mean: 1.2, std: 0.76, min: 0.1, max: 2.5 },
      { name: "species", dtype: "object", is_numeric: false, missing_count: 0 },
    ],
    preview_rows: [
      { sepal_length: 5.1, sepal_width: 3.5, petal_length: 1.4, petal_width: 0.2, species: "Iris-setosa" },
      { sepal_length: 4.9, sepal_width: 3.0, petal_length: 1.4, petal_width: 0.2, species: "Iris-setosa" },
      { sepal_length: 4.7, sepal_width: 3.2, petal_length: 1.3, petal_width: 0.2, species: "Iris-setosa" },
      { sepal_length: 4.6, sepal_width: 3.1, petal_length: 1.5, petal_width: 0.2, species: "Iris-setosa" },
      { sepal_length: 5.0, sepal_width: 3.6, petal_length: 1.4, petal_width: 0.2, species: "Iris-setosa" },
    ],
  },
};

interface DatasetInspectorProps {
  defaultDatasetId?: string;
}

export const DatasetInspector: React.FC<DatasetInspectorProps> = ({
  defaultDatasetId = "linear_housing",
}) => {
  const { dict } = useTranslation();
  const kernelUrl = useEpochStore((s) => s.kernelUrl);
  const [datasetId, setDatasetId] = useState(defaultDatasetId);
  const [data, setData] = useState<DatasetInspectResponse>(
    FALLBACK_DATASETS[defaultDatasetId] ?? FALLBACK_DATASETS.linear_housing
  );
  const [selectedColumnName, setSelectedColumnName] = useState<string>("");

  useEffect(() => {
    setDatasetId(defaultDatasetId);
  }, [defaultDatasetId]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const live = await inspectDataset(kernelUrl, datasetId);
      if (!active) return;
      const chosen =
        live ?? FALLBACK_DATASETS[datasetId] ?? FALLBACK_DATASETS.linear_housing;
      setData(chosen);
      const firstNum = chosen.columns.find((c) => c.is_numeric);
      setSelectedColumnName(firstNum?.name ?? "");
    };
    void load();
    return () => {
      active = false;
    };
  }, [kernelUrl, datasetId]);

  const activeCol: DatasetColumnStats | undefined =
    data.columns.find((c) => c.name === selectedColumnName) ??
    data.columns.find((c) => c.is_numeric);

  const hist = activeCol?.histogram ?? [];
  const maxBin = Math.max(1, ...hist.map((h) => h.count));

  return (
    <section className="epoch-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-subtle pb-4">
        <div>
          <h2 className="text-[24px] font-normal text-ink">{dict.lab.datasetInspector}</h2>
          <p className="text-[12px] text-ink-muted">{dict.lab.clickColumnHint}</p>
        </div>

        <select
          aria-label="Select dataset"
          value={datasetId}
          onChange={(e) => setDatasetId(e.target.value)}
          className="rounded-[12px] border border-subtle bg-canvas px-3.5 py-2 font-mono text-[13px] text-ink"
        >
          <option value="linear_housing">linear_housing.csv</option>
          <option value="classification_credit">classification_credit.csv</option>
          <option value="uciml_iris">uciml_iris/data.csv</option>
        </select>
      </div>

      {/* Summary strip with serif numerals */}
      <div className="grid grid-cols-3 gap-4 border-b border-subtle pb-4">
        <div>
          <p className="epoch-meta-tag text-ink-muted">{dict.lab.rowsLabel}</p>
          <p className="font-serif-num text-[28px] text-ink">{data.total_rows}</p>
        </div>
        <div>
          <p className="epoch-meta-tag text-ink-muted">{dict.lab.colsLabel}</p>
          <p className="font-serif-num text-[28px] text-ink">{data.total_columns}</p>
        </div>
        <div>
          <p className="epoch-meta-tag text-ink-muted">{dict.lab.missingLabel}</p>
          <p className="font-serif-num text-[28px] text-ink">{data.missing_percentage}%</p>
        </div>
      </div>

      {/* 5-row preview table */}
      <div className="overflow-x-auto rounded-[12px] border border-subtle">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="border-b border-subtle bg-canvas">
            <tr>
              {data.columns.map((col) => {
                const isSelected = col.name === activeCol?.name;
                return (
                  <th key={col.name} className="p-0">
                    {col.is_numeric ? (
                      <button
                        type="button"
                        onClick={() => setSelectedColumnName(col.name)}
                        className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left font-mono text-[12px] transition-colors ${
                          isSelected
                            ? "bg-elevated text-accent-ink underline"
                            : "text-ink hover:bg-elevated"
                        }`}
                      >
                        <span>{col.name}</span>
                        {col.missing_count > 0 && (
                          <span className="text-[11px] text-ink-muted">
                            ({col.missing_count} NaN)
                          </span>
                        )}
                      </button>
                    ) : (
                      <span className="block px-3 py-2.5 font-mono text-[12px] text-ink-muted">
                        {col.name}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
            {data.preview_rows.map((row, rIdx) => (
              <tr key={rIdx} className="bg-surface">
                {data.columns.map((col) => {
                  const val = row[col.name];
                  return (
                    <td key={col.name} className="whitespace-nowrap px-3 py-2 text-ink-secondary">
                      {val === null || val === undefined ? (
                        <span className="text-accent-ink">NaN</span>
                      ) : (
                        String(val)
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Column Distribution Histogram */}
      {activeCol && activeCol.is_numeric && (
        <div className="rounded-[12px] border border-subtle bg-canvas p-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-mono text-[14px] text-ink">{activeCol.name}</h3>
            <div className="flex flex-wrap gap-4 font-mono text-[12px] text-ink-secondary">
              <span>mean: {activeCol.mean ?? "-"}</span>
              <span>std: {activeCol.std ?? "-"}</span>
              <span>min: {activeCol.min ?? "-"}</span>
              <span>max: {activeCol.max ?? "-"}</span>
            </div>
          </div>

          {hist.length > 0 && (
            <svg viewBox="0 0 460 120" className="h-32 w-full">
              {hist.map((bin, i) => {
                const barW = 36;
                const x = 14 + i * 44;
                const barH = Math.max(2, (bin.count / maxBin) * 78);
                const y = 92 - barH;
                return (
                  <g key={bin.bin_label}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx="3"
                      fill="#2F5B4F"
                    />
                    <text
                      x={x + barW / 2}
                      y={108}
                      textAnchor="middle"
                      fill="var(--fg-muted)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {bin.count}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      )}
    </section>
  );
};
