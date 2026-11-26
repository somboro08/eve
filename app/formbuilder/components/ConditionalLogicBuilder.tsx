"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, Edit3, Plus, Trash2, Zap } from "lucide-react";
import type {
  FormConfig,
  FormField,
  LogicOperator,
} from "../types/form-types";

interface ConditionalLogicBuilderProps {
  form: FormConfig;
  onChange: (form: FormConfig) => void;
}

type Action = "show" | "hide";
type Strategy = "all" | "any";

interface BuilderState {
  targetFieldId: string;
  action: Action;
  strategy: Strategy;
  sourceFieldId: string;
  operator: LogicOperator;
  value: string;
  editingIndex: number | null;
}

const OPERATOR_LABELS: Record<LogicOperator, string> = {
  equals: "est égal à",
  notEquals: "est différent de",
  contains: "contient",
  greaterThan: "est supérieur à",
  lessThan: "est inférieur à",
};

const OPERATORS: LogicOperator[] = [
  "equals",
  "notEquals",
  "contains",
  "greaterThan",
  "lessThan",
];

const FIELD_TYPE_LABELS: Record<string, string> = {
  text: "Texte",
  textarea: "Texte long",
  email: "Email",
  phone: "Téléphone",
  url: "URL",
  number: "Nombre",
  address: "Adresse",
  date: "Date",
  time: "Heure",
  datetime: "Date & heure",
  select: "Liste déroulante",
  radio: "Choix unique",
  checkbox: "Cases à cocher",
  file: "Fichier",
  image: "Image",
  signature: "Signature",
  rating: "Note",
  scale: "Échelle",
  calculation: "Calcul",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "9px 12px",
  background: "var(--color-background-primary)",
  border: "0.5px solid var(--color-border-tertiary)",
  borderRadius: "var(--border-radius-md)",
  fontSize: "13px",
  color: "var(--color-text-primary)",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "11px",
  fontWeight: 600,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  color: "var(--color-text-tertiary)",
  marginBottom: "6px",
};

function emptyBuilder(firstFieldId: string, secondFieldId: string): BuilderState {
  return {
    targetFieldId: firstFieldId,
    action: "show",
    strategy: "all",
    sourceFieldId: secondFieldId,
    operator: "equals",
    value: "",
    editingIndex: null,
  };
}

export default function ConditionalLogicBuilder({ form, onChange }: ConditionalLogicBuilderProps) {
  const fieldsWithSection = useMemo(
    () =>
      form.sections.flatMap((section) =>
        section.fields
          .filter((field) => !["divider", "section", "html"].includes(field.type))
          .map((field) => ({ field, sectionTitle: section.title, sectionId: section.id }))
      ),
    [form.sections]
  );

  const [builder, setBuilder] = useState<BuilderState>(() =>
    emptyBuilder(
      fieldsWithSection[0]?.field.id ?? "",
      fieldsWithSection[1]?.field.id ?? fieldsWithSection[0]?.field.id ?? ""
    )
  );

  const targetFields = fieldsWithSection.filter(
    ({ field }) => !["divider", "section", "html", "calculation"].includes(field.type)
  );
  const sourceFields = fieldsWithSection.filter(
    ({ field }) => !["divider", "section", "html", "calculation", "file", "image", "signature"].includes(field.type)
  );

  const fieldById = useMemo(() => {
    const map = new Map<string, FormField>();
    form.sections.forEach((section) => section.fields.forEach((field) => map.set(field.id, field)));
    return map;
  }, [form.sections]);

  const configuredFields = targetFields.filter(
    ({ field }) => field.logic?.enabled && (field.logic.rules?.length ?? 0) > 0
  );

  const totalRules = configuredFields.reduce(
    (sum, { field }) => sum + (field.logic?.rules?.length ?? 0),
    0
  );

  const updateFieldLogic = (
    fieldId: string,
    updater: (field: FormField) => FormField["logic"] | undefined
  ) => {
    onChange({
      ...form,
      sections: form.sections.map((section) => ({
        ...section,
        fields: section.fields.map((field) => {
          if (field.id !== fieldId) return field;
          const nextLogic = updater(field);
          return nextLogic === undefined ? { ...field, logic: undefined } : { ...field, logic: nextLogic };
        }),
      })),
    });
  };

  const resetBuilder = () => {
    setBuilder((current) =>
      emptyBuilder(
        current.targetFieldId || targetFields[0]?.field.id || "",
        current.sourceFieldId || sourceFields[0]?.field.id || ""
      )
    );
  };

  const handleSubmit = () => {
    if (!builder.targetFieldId || !builder.sourceFieldId) return;
    if (builder.value.trim() === "") return;

    updateFieldLogic(builder.targetFieldId, (field) => {
      const existing = field.logic ?? {
        enabled: true,
        rules: [],
        action: builder.action,
        strategy: builder.strategy,
      };
      const rules = [...existing.rules];
      const rule = {
        fieldId: builder.sourceFieldId,
        operator: builder.operator,
        value: builder.value.trim(),
      };

      if (builder.editingIndex !== null && rules[builder.editingIndex]) {
        rules[builder.editingIndex] = rule;
      } else {
        rules.push(rule);
      }

      return {
        enabled: true,
        rules,
        action: builder.action,
        strategy: builder.strategy,
      };
    });

    resetBuilder();
  };

  const handleAddCondition = (fieldId: string) => {
    const field = fieldById.get(fieldId);
    setBuilder({
      targetFieldId: fieldId,
      action: field?.logic?.action ?? "show",
      strategy: field?.logic?.strategy ?? "all",
      sourceFieldId:
        sourceFields.find(({ field: candidate }) => candidate.id !== fieldId)?.field.id ??
        sourceFields[0]?.field.id ??
        "",
      operator: "equals",
      value: "",
      editingIndex: null,
    });
  };

  const handleEditRule = (fieldId: string, index: number) => {
    const field = fieldById.get(fieldId);
    const rule = field?.logic?.rules[index];
    if (!field || !rule) return;

    setBuilder({
      targetFieldId: fieldId,
      action: field.logic?.action ?? "show",
      strategy: field.logic?.strategy ?? "all",
      sourceFieldId: rule.fieldId,
      operator: rule.operator,
      value: String(rule.value ?? ""),
      editingIndex: index,
    });
  };

  const handleDeleteRule = (fieldId: string, index: number) => {
    updateFieldLogic(fieldId, (field) => {
      if (!field.logic) return undefined;
      const rules = field.logic.rules.filter((_, ruleIndex) => ruleIndex !== index);
      return { ...field.logic, enabled: rules.length > 0, rules };
    });
  };

  const handleClearLogic = (fieldId: string) => {
    updateFieldLogic(fieldId, () => undefined);
  };

  const handleToggle = (fieldId: string) => {
    updateFieldLogic(fieldId, (field) => {
      if (!field.logic) return undefined;
      return { ...field.logic, enabled: !field.logic.enabled };
    });
  };

  const handleActionChange = (fieldId: string, action: Action) => {
    updateFieldLogic(fieldId, (field) => {
      if (!field.logic) return undefined;
      return { ...field.logic, action };
    });
  };

  const handleStrategyChange = (fieldId: string, strategy: Strategy) => {
    updateFieldLogic(fieldId, (field) => {
      if (!field.logic) return undefined;
      return { ...field.logic, strategy };
    });
  };

  const sourceField = fieldById.get(builder.sourceFieldId);
  const sourceOptions = sourceField?.options ?? [];
  const targetField = fieldById.get(builder.targetFieldId);
  const sourceIsNumeric = sourceField?.type === "number" || sourceField?.type === "scale" || sourceField?.type === "rating";
  const canSubmit =
    Boolean(builder.targetFieldId) &&
    Boolean(builder.sourceFieldId) &&
    builder.value.trim().length > 0 &&
    builder.targetFieldId !== builder.sourceFieldId;

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "2.5rem 1.5rem" }}>
      <div style={{ maxWidth: "980px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ padding: "8px", background: "var(--color-background-info)", borderRadius: "8px", display: "flex" }}>
                <Zap size={18} color="var(--color-text-info)" />
              </div>
              <h1 style={{ fontSize: "20px", fontWeight: 600, color: "var(--color-text-primary)", margin: 0 }}>
                Logique conditionnelle
              </h1>
            </div>
            <p style={{ fontSize: "13px", color: "var(--color-text-tertiary)", margin: "8px 0 0 0", maxWidth: "620px" }}>
              Affichez ou masquez un champ selon les réponses précédentes. Les règles sont
              enregistrées avec le formulaire et appliquées dans l&apos;aperçu comme sur le lien public.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ padding: "10px 16px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", textAlign: "center" }}>
              <div style={{ fontSize: "18px", fontWeight: 600, color: "var(--color-text-primary)" }}>{configuredFields.length}</div>
              <div style={{ fontSize: "11px", color: "var(--color-text-tertiary)" }}>champ(s) conditionné(s)</div>
            </div>
            <div style={{ padding: "10px 16px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", textAlign: "center" }}>
              <div style={{ fontSize: "18px", fontWeight: 600, color: "var(--color-text-primary)" }}>{totalRules}</div>
              <div style={{ fontSize: "11px", color: "var(--color-text-tertiary)" }}>règle(s)</div>
            </div>
          </div>
        </div>

        {targetFields.length < 2 && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "14px 16px", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", fontSize: "13px", color: "var(--color-text-secondary)" }}>
            <AlertCircle size={16} />
            Ajoutez au moins deux champs au formulaire pour créer une condition.
          </div>
        )}

        {/* Builder */}
        {targetFields.length >= 2 && (
          <section style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
            <div style={{ padding: "14px 18px", borderBottom: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-primary)" }}>
                {builder.editingIndex !== null ? "Modifier la condition" : "Nouvelle condition"}
              </div>
              {builder.editingIndex !== null && (
                <button
                  type="button"
                  onClick={resetBuilder}
                  style={{ fontSize: "12px", color: "var(--color-text-tertiary)", background: "transparent", border: "none", cursor: "pointer" }}
                >
                  Annuler la modification
                </button>
              )}
            </div>

            <div style={{ padding: "18px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px" }}>
              <div>
                <label style={labelStyle}>Champ à conditionner</label>
                <select
                  style={inputStyle}
                  value={builder.targetFieldId}
                  onChange={(event) => {
                    const field = fieldById.get(event.target.value);
                    setBuilder((current) => ({
                      ...current,
                      targetFieldId: event.target.value,
                      action: field?.logic?.action ?? current.action,
                      strategy: field?.logic?.strategy ?? current.strategy,
                      editingIndex: null,
                    }));
                  }}
                >
                  {targetFields.map(({ field, sectionTitle }) => (
                    <option key={field.id} value={field.id}>
                      {sectionTitle} — {field.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Action</label>
                <select
                  style={inputStyle}
                  value={builder.action}
                  onChange={(event) => setBuilder((current) => ({ ...current, action: event.target.value as Action }))}
                >
                  <option value="show">Afficher le champ</option>
                  <option value="hide">Masquer le champ</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Logique</label>
                <select
                  style={inputStyle}
                  value={builder.strategy}
                  onChange={(event) => setBuilder((current) => ({ ...current, strategy: event.target.value as Strategy }))}
                >
                  <option value="all">Toutes les conditions</option>
                  <option value="any">Au moins une condition</option>
                </select>
              </div>
            </div>

            <div style={{ padding: "0 18px 18px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px", alignItems: "end" }}>
              <div>
                <label style={labelStyle}>Si le champ</label>
                <select
                  style={inputStyle}
                  value={builder.sourceFieldId}
                  onChange={(event) => setBuilder((current) => ({ ...current, sourceFieldId: event.target.value, value: "", operator: "equals" }))}
                >
                  {sourceFields
                    .filter(({ field }) => field.id !== builder.targetFieldId)
                    .map(({ field, sectionTitle }) => (
                      <option key={field.id} value={field.id}>
                        {sectionTitle} — {field.label}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Opérateur</label>
                <select
                  style={inputStyle}
                  value={builder.operator}
                  onChange={(event) => setBuilder((current) => ({ ...current, operator: event.target.value as LogicOperator }))}
                >
                  {OPERATORS.map((operator) => (
                    <option key={operator} value={operator}>
                      {OPERATOR_LABELS[operator]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Valeur</label>
                {sourceOptions.length > 0 ? (
                  <select
                    style={inputStyle}
                    value={builder.value}
                    onChange={(event) => setBuilder((current) => ({ ...current, value: event.target.value }))}
                  >
                    <option value="">Sélectionner…</option>
                    {sourceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    style={inputStyle}
                    type={sourceIsNumeric ? "number" : sourceField?.type === "date" ? "date" : "text"}
                    value={builder.value}
                    placeholder={sourceField ? `Valeur attendue (${FIELD_TYPE_LABELS[sourceField.type] ?? sourceField.type})` : "Valeur attendue"}
                    onChange={(event) => setBuilder((current) => ({ ...current, value: event.target.value }))}
                  />
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 18px",
                    borderRadius: "var(--border-radius-md)",
                    border: "none",
                    background: canSubmit ? "var(--c-purple-600)" : "var(--color-border-tertiary)",
                    color: canSubmit ? "#ffffff" : "var(--color-text-tertiary)",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: canSubmit ? "pointer" : "not-allowed",
                  }}
                >
                  {builder.editingIndex !== null ? <Check size={15} /> : <Plus size={15} />}
                  {builder.editingIndex !== null ? "Enregistrer" : "Ajouter la condition"}
                </button>
              </div>
            </div>

            <div style={{ padding: "12px 18px", background: "var(--color-background-secondary)", borderTop: "0.5px solid var(--color-border-tertiary)", fontSize: "12px", color: "var(--color-text-secondary)" }}>
              {targetField ? (
                <>
                  <strong style={{ color: "var(--color-text-primary)" }}>{targetField.label}</strong>{" "}
                  sera {builder.action === "show" ? "affiché" : "masqué"} si{" "}
                  {builder.strategy === "all" ? "toutes les conditions" : "au moins une condition"} sont remplies.
                </>
              ) : (
                "Sélectionnez un champ à conditionner."
              )}
            </div>
          </section>
        )}

        {/* Configured rules */}
        <section style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h2 style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-text-primary)", margin: 0 }}>
            Conditions configurées
          </h2>

          {configuredFields.length === 0 ? (
            <div style={{ padding: "3rem 1.5rem", textAlign: "center", background: "var(--color-background-primary)", border: "0.5px dashed var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)" }}>
              <Zap size={28} strokeWidth={1.5} color="var(--color-text-tertiary)" style={{ margin: "0 auto 12px" }} />
              <div style={{ fontSize: "14px", fontWeight: 500, color: "var(--color-text-primary)", marginBottom: "6px" }}>
                Aucune règle pour le moment
              </div>
              <p style={{ fontSize: "12px", color: "var(--color-text-tertiary)", margin: 0 }}>
                Créez votre première condition pour rendre le formulaire plus intelligent.
              </p>
            </div>
          ) : (
            configuredFields.map(({ field, sectionTitle }) => {
              const logic = field.logic!;
              return (
                <div
                  key={field.id}
                  style={{
                    background: "var(--color-background-primary)",
                    border: "0.5px solid var(--color-border-tertiary)",
                    borderRadius: "var(--border-radius-lg)",
                    padding: "16px 18px",
                    opacity: logic.enabled ? 1 : 0.6,
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "14px" }}>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--color-text-primary)" }}>{field.label}</div>
                      <div style={{ fontSize: "11px", color: "var(--color-text-tertiary)", marginTop: "2px" }}>
                        {sectionTitle} · {FIELD_TYPE_LABELS[field.type] ?? field.type}
                      </div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                      <select
                        value={logic.action}
                        onChange={(event) => handleActionChange(field.id, event.target.value as Action)}
                        style={{ ...inputStyle, width: "auto", padding: "6px 10px", fontSize: "12px" }}
                      >
                        <option value="show">Afficher</option>
                        <option value="hide">Masquer</option>
                      </select>
                      <select
                        value={logic.strategy}
                        onChange={(event) => handleStrategyChange(field.id, event.target.value as Strategy)}
                        style={{ ...inputStyle, width: "auto", padding: "6px 10px", fontSize: "12px" }}
                      >
                        <option value="all">Toutes</option>
                        <option value="any">Au moins une</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleToggle(field.id)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: "var(--border-radius-md)",
                          border: "0.5px solid var(--color-border-tertiary)",
                          background: logic.enabled ? "var(--color-background-info)" : "var(--color-background-secondary)",
                          color: logic.enabled ? "var(--color-text-info)" : "var(--color-text-tertiary)",
                          fontSize: "12px",
                          fontWeight: 500,
                          cursor: "pointer",
                        }}
                      >
                        {logic.enabled ? "Active" : "Inactive"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClearLogic(field.id)}
                        title="Supprimer toutes les conditions de ce champ"
                        style={{ padding: "6px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", background: "transparent", color: "var(--color-text-danger)", cursor: "pointer", display: "flex" }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {logic.rules.map((rule, index) => {
                      const source = fieldById.get(rule.fieldId);
                      return (
                        <div
                          key={`${field.id}-${index}`}
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                            padding: "10px 12px",
                            background: "var(--color-background-secondary)",
                            borderRadius: "var(--border-radius-md)",
                          }}
                        >
                          <div style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>
                            <span style={{ color: "var(--color-text-tertiary)" }}>Si </span>
                            <strong style={{ color: "var(--color-text-primary)" }}>
                              {source?.label ?? "Champ supprimé"}
                            </strong>{" "}
                            {OPERATOR_LABELS[rule.operator]}{" "}
                            <span style={{ padding: "2px 7px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "999px", fontWeight: 500 }}>
                              {String(rule.value)}
                            </span>
                          </div>

                          <div style={{ display: "flex", gap: "4px" }}>
                            <button
                              type="button"
                              onClick={() => handleEditRule(field.id, index)}
                              title="Modifier"
                              style={{ padding: "5px", border: "none", background: "transparent", color: "var(--color-text-tertiary)", cursor: "pointer", display: "flex" }}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRule(field.id, index)}
                              title="Supprimer"
                              style={{ padding: "5px", border: "none", background: "transparent", color: "var(--color-text-danger)", cursor: "pointer", display: "flex" }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddCondition(field.id)}
                    style={{ marginTop: "10px", display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 10px", borderRadius: "var(--border-radius-md)", border: "0.5px dashed var(--color-border-tertiary)", background: "transparent", color: "var(--color-text-info)", fontSize: "12px", fontWeight: 500, cursor: "pointer" }}
                  >
                    <Plus size={13} /> Ajouter une condition
                  </button>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
