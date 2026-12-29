"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface FactDraft {
  key: string;
  label: string;
  label_en: string;
  value: string;
  value_en: string;
}

const COLUMNS = [
  { field: "label", placeholder: "Tên chỉ tiêu, ví dụ: Dân số" },
  { field: "value", placeholder: "Giá trị, ví dụ: 37,6 triệu (2024)" },
  { field: "label_en", placeholder: "Tên tiếng Anh" },
  { field: "value_en", placeholder: "Giá trị tiếng Anh" },
] as const;

const MAX_FACTS = 30;

export function FactsField({
  values,
  onChange,
  onAdd,
}: {
  values: FactDraft[];
  onChange: (values: FactDraft[]) => void;
  onAdd: () => void;
}) {
  return (
    <div className="space-y-3">
      {values.map((fact, index) => (
        <div
          key={fact.key}
          className="flex items-start gap-3 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-3"
        >
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            {COLUMNS.map(({ field, placeholder }) => (
              <Input
                key={field}
                value={fact[field]}
                placeholder={placeholder}
                aria-label={`${placeholder} (dòng ${index + 1})`}
                onChange={(event) =>
                  onChange(values.map((item) => (item.key === fact.key ? { ...item, [field]: event.target.value } : item)))
                }
              />
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0 border-red-200 text-red-700 hover:bg-red-50"
            aria-label={`Xóa chỉ tiêu dòng ${index + 1}`}
            onClick={() => onChange(values.filter((item) => item.key !== fact.key))}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={onAdd} disabled={values.length >= MAX_FACTS}>
        <Plus className="mr-2 h-4 w-4" />
        Thêm chỉ tiêu
      </Button>
    </div>
  );
}
