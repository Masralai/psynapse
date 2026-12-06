"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  createCredential,
  deleteCredential,
  getCredentialsStatus,
  listCredentials,
  listModels,
  listProviders,
  testCredential,
} from "@/lib/api/endpoints";
import { appMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CheckCircle, Key, Plugs, Trash, WarningCircle } from "@phosphor-icons/react";

type NewCredState = {
  provider: string;
  name: string;
  api_key: string;
  base_url: string;
};

export function SettingsPanel({ embedded = false }: { embedded?: boolean }) {
  const qc = useQueryClient();
  const providers = useQuery({ queryKey: ["providers"], queryFn: listProviders });
  const credentials = useQuery({ queryKey: ["credentials"], queryFn: () => listCredentials() });
  const models = useQuery({ queryKey: ["models"], queryFn: () => listModels() });
  const status = useQuery({ queryKey: ["credentials-status"], queryFn: getCredentialsStatus });

  const [form, setForm] = useState<NewCredState>({
    provider: "",
    name: "",
    api_key: "",
    base_url: "",
  });
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const providerOptions = providers.data ?? [];
  const selectedProvider = useMemo(
    () => providerOptions.find((p) => p.name === form.provider) ?? providerOptions[0],
    [providerOptions, form.provider]
  );

  const effectiveProvider = form.provider || selectedProvider?.name || "";

  const create = useMutation({
    mutationFn: async () => {
      const provider = effectiveProvider;
      if (!provider) throw new Error("Select a provider");
      const payload: any = {
        name: form.name.trim() || `${provider} key`,
        provider,
        modalities: selectedProvider?.modalities ?? ["language"],
      };
      if (form.api_key.trim()) payload.api_key = form.api_key.trim();
      if (form.base_url.trim()) payload.base_url = form.base_url.trim();
      return createCredential(payload);
    },
    onSuccess: async () => {
      setMessage({ kind: "ok", text: "Provider key saved." });
      setForm((f) => ({ ...f, name: "", api_key: "", base_url: "" }));
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["credentials"] }),
        qc.invalidateQueries({ queryKey: ["credentials-status"] }),
        qc.invalidateQueries({ queryKey: ["models"] }),
      ]);
    },
    onError: (err: any) => {
      setMessage({ kind: "error", text: err?.message || "Could not save key." });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteCredential(id),
    onSuccess: async () => {
      setMessage({ kind: "ok", text: "Credential removed." });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["credentials"] }),
        qc.invalidateQueries({ queryKey: ["credentials-status"] }),
        qc.invalidateQueries({ queryKey: ["models"] }),
      ]);
    },
    onError: (err: any) => setMessage({ kind: "error", text: err?.message || "Could not remove credential." }),
  });

  const test = useMutation({
    mutationFn: (id: string) => testCredential(id),
    onSuccess: (res) => {
      setMessage({
        kind: res.success ? "ok" : "error",
        text: res.message || (res.success ? "Connection successful." : "Connection failed."),
      });
    },
    onError: (err: any) => setMessage({ kind: "error", text: err?.message || "Connection test failed." }),
  });

  const encryptionConfigured = status.data?.encryption_configured;
  const hasAnyCredential = (credentials.data?.length ?? 0) > 0;
  const hasLanguageModel = (models.data ?? []).some((m) => (m.type ?? "language") === "language");

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={appMotion.ui}
      className={cn("space-y-3", embedded ? "mx-auto max-w-3xl" : "mx-auto max-w-3xl p-5")}
    >
      {!embedded && (
        <div className="mb-5">
          <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-1 text-[13px] text-fg-tertiary">
            Configure provider keys for the hosted backend.
          </p>
        </div>
      )}

      <Section
        title="Provider API keys"
        hint="Keys are stored by the backend for this deployment. Never put secrets in frontend env vars."
      >
        {status.data && encryptionConfigured === false && (
          <Notice kind="error">
            Backend encryption is not configured (<code>PSYNAPSE_ENCRYPTION_KEY</code>). Keys cannot be saved until the operator sets it.
          </Notice>
        )}
        {status.data && encryptionConfigured !== false && !hasAnyCredential && (
          <Notice kind="warn">
            No provider keys configured yet. Add a key to enable AI-powered notebook features.
          </Notice>
        )}
        {status.data && hasAnyCredential && !hasLanguageModel && (
          <Notice kind="warn">
            A credential exists, but no language model is registered/configured. Use model discovery/auto-assign in the backend API or configure models after adding a key.
          </Notice>
        )}
        {message && <Notice kind={message.kind === "ok" ? "ok" : "error"}>{message.text}</Notice>}

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Provider">
            <select
              value={effectiveProvider}
              onChange={(e) => setForm((f) => ({ ...f, provider: e.target.value }))}
              className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 text-[13px] text-foreground focus:border-hairline-strong focus:outline-none"
            >
              {providerOptions.length === 0 && <option value="">Loading providers…</option>}
              {providerOptions.map((p) => (
                <option key={p.name} value={p.name} className="bg-popover">
                  {p.displayName} ({p.name})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Label (optional)">
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder={selectedProvider ? `${selectedProvider.displayName} key` : "My provider key"}
              className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 text-[13px] text-foreground placeholder:text-fg-tertiary focus:border-hairline-strong focus:outline-none"
            />
          </Field>
        </div>

        <Field label="API key">
          <input
            type="password"
            value={form.api_key}
            onChange={(e) => setForm((f) => ({ ...f, api_key: e.target.value }))}
            placeholder="Paste provider API key"
            className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground placeholder:text-fg-tertiary focus:border-hairline-strong focus:outline-none"
          />
        </Field>

        {(effectiveProvider === "ollama" || effectiveProvider === "openai_compatible" || effectiveProvider === "anthropic_compatible" || effectiveProvider === "azure") && (
          <Field label={effectiveProvider === "azure" ? "Endpoint URL (optional)" : "Base URL (optional)"}>
            <input
              value={form.base_url}
              onChange={(e) => setForm((f) => ({ ...f, base_url: e.target.value }))}
              placeholder={effectiveProvider === "ollama" ? "http://localhost:11434" : "https://..."}
              className="w-full rounded-md border border-hairline bg-background/60 px-3 py-2 font-mono text-[13px] text-foreground placeholder:text-fg-tertiary focus:border-hairline-strong focus:outline-none"
            />
          </Field>
        )}

        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-fg-tertiary">
            {selectedProvider?.docsUrl ? (
              <a href={selectedProvider.docsUrl} target="_blank" rel="noreferrer" className="underline hover:text-foreground">
                Provider docs
              </a>
            ) : (
              "Use a key with access to the models you need."
            )}
          </p>
          <button
            onClick={() => { setMessage(null); create.mutate(); }}
            disabled={create.isPending || !effectiveProvider}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12px] font-medium text-background transition-opacity disabled:opacity-40"
          >
            <Key className="size-3.5" />
            {create.isPending ? "Saving…" : "Save key"}
          </button>
        </div>
      </Section>

      <Section title="Configured credentials" hint="Stored on the backend. Keys are never shown back to the browser.">
        {credentials.isLoading ? (
          <p className="text-[12px] text-fg-tertiary">Loading credentials…</p>
        ) : (credentials.data?.length ?? 0) === 0 ? (
          <p className="text-[12px] text-fg-tertiary">No credentials saved.</p>
        ) : (
          <div className="space-y-2">
            {credentials.data!.map((cred) => (
              <div key={cred.id} className="flex items-center gap-3 rounded-md border border-hairline bg-background/40 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13px] font-medium text-foreground">{cred.name}</span>
                    <span className="rounded-full border border-hairline px-1.5 py-0.5 font-mono text-[10px] text-fg-tertiary">
                      {cred.provider}
                    </span>
                    {cred.hasApiKey && <span className="font-mono text-[10px] text-fg-tertiary">key set</span>}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-fg-tertiary">
                    {cred.modelCount} model{cred.modelCount === 1 ? "" : "s"} linked
                    {cred.baseUrl ? ` · ${cred.baseUrl}` : ""}
                    {cred.decryptionError ? " · decryption error" : ""}
                  </div>
                </div>
                <button
                  onClick={() => { setMessage(null); test.mutate(cred.id); }}
                  disabled={test.isPending}
                  className="inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 text-[11px] text-fg-secondary hover:text-foreground disabled:opacity-40"
                >
                  <Plugs className="size-3.5" />
                  Test
                </button>
                <button
                  onClick={() => { setMessage(null); remove.mutate(cred.id); }}
                  disabled={remove.isPending}
                  className="inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 text-[11px] text-red-300/90 hover:text-red-200 disabled:opacity-40"
                  aria-label={`Delete ${cred.name}`}
                >
                  <Trash className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Models" hint="Models discovered/registered for configured providers.">
        {(models.data?.length ?? 0) === 0 ? (
          <p className="text-[12px] text-fg-tertiary">
            No models registered yet. After saving a key, register/discover models via the API or backend workflow. The chat features need a default language model configured.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {models.data!.slice(0, 40).map((m) => (
              <span key={m.id} className="rounded-full border border-hairline bg-background/40 px-2.5 py-1 font-mono text-[10px] text-fg-secondary">
                {m.label} <span className="text-fg-tertiary">· {m.provider}</span>
              </span>
            ))}
          </div>
        )}
      </Section>

      <Section title="Deployment note" hint="Hosted web + hosted backend">
        <p className="text-[12px] leading-relaxed text-fg-secondary">
          This web UI is designed to call a separately hosted Psynapse backend. Set{" "}
          <code className="font-mono text-[11px]">NEXT_PUBLIC_API_URL</code> (or use the built-in{" "}
          <code className="font-mono text-[11px]">/api</code> proxy) so requests reach the backend. The backend must allow the web origin via CORS. Only Notebooks and the demo notebook flow are the supported working areas right now.
        </p>
      </Section>
    </motion.div>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-card border border-hairline bg-card/50 p-4">
      <div className="mb-3">
        <div className="text-[13px] font-medium">{title}</div>
        <div className="font-mono text-[10px] text-fg-tertiary">{hint}</div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-fg-tertiary">
        {label}
      </span>
      {children}
    </label>
  );
}

function Notice({ kind, children }: { kind: "ok" | "error" | "warn"; children: React.ReactNode }) {
  const Icon = kind === "ok" ? CheckCircle : kind === "warn" ? WarningCircle : WarningCircle;
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border px-3 py-2 text-[12px]",
        kind === "ok" && "border-emerald-500/20 bg-emerald-500/5 text-emerald-200",
        kind === "warn" && "border-amber-500/20 bg-amber-500/5 text-amber-100",
        kind === "error" && "border-red-500/20 bg-red-500/5 text-red-200"
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
