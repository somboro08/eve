import type { FieldType, FormConfig, FormField, Option } from "../types/form-types";
import { initialFormConfig } from "../data/form-templates";

const FIELD_TYPES = new Set<FieldType>([
  "text", "textarea", "email", "phone", "url", "number", "address", "date", "time", "datetime",
  "select", "radio", "checkbox", "file", "image", "signature", "rating", "scale", "section", "divider", "html", "calculation",
]);
const CHOICE_TYPES = new Set<FieldType>(["select", "radio", "checkbox"]);

function asRecord(value: unknown): Record<string, any> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, any> : {};
}

function slug(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "option";
}

function normalizeOptions(value: unknown, label: string): Option[] {
  const raw = Array.isArray(value) ? value : [];
  const usedValues = new Set<string>();
  const options = raw.map((entry, index) => {
    const option = typeof entry === "string" ? { label: entry } : asRecord(entry);
    const optionLabel = String(option.label ?? option.title ?? `Option ${index + 1}`).trim();
    const baseValue = String(option.value ?? slug(optionLabel)).trim() || slug(optionLabel);
    let optionValue = baseValue;
    let suffix = 2;
    while (usedValues.has(optionValue)) optionValue = `${baseValue}_${suffix++}`;
    usedValues.add(optionValue);
    return { label: optionLabel, value: optionValue };
  }).filter((option) => option.label);
  if (options.length >= 2) return options;
  const lower = label.toLowerCase();
  if (/billet|ticket/.test(lower)) return [{ label: "Standard", value: "standard" }, { label: "VIP", value: "vip" }];
  if (/oui|particip|présen|present/.test(lower)) return [{ label: "Oui", value: "oui" }, { label: "Non", value: "non" }];
  return [{ label: "Option 1", value: "option_1" }, { label: "Option 2", value: "option_2" }];
}

export function parseGeneratedForm(text: unknown): unknown {
  if (typeof text !== "string") throw new Error("La réponse de l’IA est vide.");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("L’IA n’a pas renvoyé un formulaire exploitable.");
  return JSON.parse(text.slice(start, end + 1));
}

export function normalizeGeneratedFormConfig(input: unknown): FormConfig {
  const raw = asRecord(input);
  const sourceSections = Array.isArray(raw.sections) ? raw.sections : [];
  const sections = sourceSections.length ? sourceSections : [{ title: "Questions", fields: Array.isArray(raw.fields) ? raw.fields : [] }];
  const ids = new Set<string>();
  const normalizedSections = sections.map((sectionValue: unknown, sectionIndex: number) => {
    const section = asRecord(sectionValue);
    const fields = (Array.isArray(section.fields) ? section.fields : []).map((fieldValue: unknown, fieldIndex: number) => {
      const field = asRecord(fieldValue);
      const type = FIELD_TYPES.has(field.type as FieldType) ? field.type as FieldType : "text";
      const label = String(field.label ?? field.title ?? `Question ${fieldIndex + 1}`).trim();
      const baseId = String(field.id ?? `field_${sectionIndex + 1}_${fieldIndex + 1}`).replace(/[^\w-]/g, "_");
      const safeBaseId = baseId || `field_${sectionIndex + 1}_${fieldIndex + 1}`;
      let id = safeBaseId;
      let duplicateSuffix = 2;
      while (ids.has(id)) id = `${safeBaseId}_${duplicateSuffix++}`;
      ids.add(id);
      const fieldOptions = CHOICE_TYPES.has(type) ? normalizeOptions(field.options ?? field.choices, label) : undefined;
      const rawLogic = asRecord(field.logic ?? field.conditionalLogic);
      const rules = (Array.isArray(rawLogic.rules) ? rawLogic.rules : rawLogic.fieldId ? [rawLogic] : []).map((ruleValue: unknown) => {
        const rule = asRecord(ruleValue);
        return {
          fieldId: String(rule.fieldId ?? rule.sourceFieldId ?? ""),
          operator: ["equals", "notEquals", "contains", "greaterThan", "lessThan"].includes(rule.operator) ? rule.operator : "equals",
          value: rule.value ?? "",
        };
      }).filter((rule) => rule.fieldId);
      const logic = rules.length ? {
        enabled: rawLogic.enabled !== false,
        rules,
        action: rawLogic.action === "hide" ? "hide" as const : "show" as const,
        strategy: rawLogic.strategy === "any" ? "any" as const : "all" as const,
      } : undefined;
      return {
        ...field,
        id,
        type,
        label,
        name: String(field.name ?? slug(label)),
        placeholder: typeof field.placeholder === "string" ? field.placeholder : "",
        description: typeof field.description === "string" ? field.description : undefined,
        required: Boolean(field.required),
        options: fieldOptions,
        advanced: type === "checkbox" ? { ...asRecord(field.advanced), multiple: true } : field.advanced,
        logic,
        position: {
          x: Number(field.position?.x) || 0,
          y: Number(field.position?.y) || fieldIndex,
          width: Math.min(12, Math.max(1, Number(field.position?.width) || 12)),
          order: Number(field.position?.order) || fieldIndex,
        },
      } as FormField;
    });
    return {
      id: String(section.id ?? `section_${sectionIndex + 1}`),
      title: String(section.title ?? `Section ${sectionIndex + 1}`),
      description: typeof section.description === "string" ? section.description : "",
      fields,
      collapsed: Boolean(section.collapsed),
    };
  });

  const orderedFields = normalizedSections.flatMap((section) => section.fields);
  const fieldOrder = new Map(orderedFields.map((field, index) => [field.id, index] as const));
  const fieldTypeById = new Map(orderedFields.map((field) => [field.id, field.type] as const));
  const knownNames = new Map(normalizedSections.flatMap((section) => section.fields.map((field) => [field.name, field.id] as const)));
  for (const field of orderedFields) {
    if (!field.logic) continue;
    const currentOrder = fieldOrder.get(field.id) ?? 0;
    field.logic.rules = field.logic.rules
      .map((rule) => ({ ...rule, fieldId: fieldOrder.has(rule.fieldId) ? rule.fieldId : knownNames.get(rule.fieldId) ?? "" }))
      .filter((rule) => {
        const sourceOrder = fieldOrder.get(rule.fieldId);
        return sourceOrder !== undefined && sourceOrder < currentOrder && CHOICE_TYPES.has(fieldTypeById.get(rule.fieldId) as FieldType);
      });
    if (!field.logic.rules.length) field.logic = undefined;
  }

  const now = new Date().toISOString();
  const type = ["event", "survey", "application", "contact", "payment"].includes(raw.type) ? raw.type : "event";
  const title = String(raw.title ?? raw.name ?? "Formulaire généré par IA").trim();
  return {
    ...initialFormConfig,
    ...raw,
    id: String(raw.id ?? `ai_${Date.now()}`),
    title,
    description: String(raw.description ?? ""),
    type,
    status: "draft",
    header: Array.isArray(raw.header) ? raw.header : [{ id: "header_title", type: "title", content: title, style: { textAlign: "left", fontWeight: "bold" } }],
    intro: { ...initialFormConfig.intro, ...asRecord(raw.intro), images: Array.isArray(raw.intro?.images) ? raw.intro.images : [] },
    sections: normalizedSections,
    style: { ...initialFormConfig.style, ...asRecord(raw.style) },
    created: now,
    updated: now,
  } as FormConfig;
}
