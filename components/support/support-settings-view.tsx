"use client";

import * as React from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/auth";
import {
  createTag,
  createTagType,
  deleteTag,
  deleteTagType,
  fetchSupportTags,
  fetchSupportTagTypes,
  updateTag,
  updateTagType,
  type TagItem,
  type TagTypeItem,
} from "@/lib/api/tags";
import { cn } from "@/lib/utils";

interface TypeFormState {
  id: string | null;
  name: string;
  code: string;
  description: string;
  isActive: boolean;
}

interface TagFormState {
  id: string | null;
  tagTypeId: string;
  label: string;
  code: string;
  sortOrder: string;
  isDefault: boolean;
  isActive: boolean;
}

const EMPTY_TYPE_FORM: TypeFormState = {
  id: null,
  name: "",
  code: "",
  description: "",
  isActive: true,
};

const EMPTY_TAG_FORM: TagFormState = {
  id: null,
  tagTypeId: "",
  label: "",
  code: "",
  sortOrder: "0",
  isDefault: false,
  isActive: true,
};

export function SupportSettingsView() {
  const [tagTypes, setTagTypes] = React.useState<TagTypeItem[]>([]);
  const [tags, setTags] = React.useState<TagItem[]>([]);
  const [selectedTypeId, setSelectedTypeId] = React.useState<string>("all");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [typeFormOpen, setTypeFormOpen] = React.useState(false);
  const [typeForm, setTypeForm] = React.useState<TypeFormState>(EMPTY_TYPE_FORM);
  const [savingType, setSavingType] = React.useState(false);

  const [tagFormOpen, setTagFormOpen] = React.useState(false);
  const [tagForm, setTagForm] = React.useState<TagFormState>(EMPTY_TAG_FORM);
  const [savingTag, setSavingTag] = React.useState(false);

  const [busyId, setBusyId] = React.useState<string | null>(null);

  const loadAll = React.useCallback(async () => {
    setError(null);
    try {
      const [loadedTypes, loadedTags] = await Promise.all([
        fetchSupportTagTypes(),
        fetchSupportTags(),
      ]);
      setTagTypes(loadedTypes);
      setTags(loadedTags);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load tag configuration."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    Promise.all([fetchSupportTagTypes(), fetchSupportTags()])
      .then(([loadedTypes, loadedTags]) => {
        if (!active) return;
        setTagTypes(loadedTypes);
        setTags(loadedTags);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load tag configuration."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleTags = React.useMemo(() => {
    if (selectedTypeId === "all") return tags;
    return tags.filter((tag) => tag.tagTypeId === selectedTypeId);
  }, [tags, selectedTypeId]);

  const selectedType = React.useMemo(
    () => tagTypes.find((type) => type.id === selectedTypeId) ?? null,
    [tagTypes, selectedTypeId]
  );

  function openCreateType() {
    setTypeForm(EMPTY_TYPE_FORM);
    setTypeFormOpen(true);
  }

  function openEditType(type: TagTypeItem) {
    setTypeForm({
      id: type.id,
      name: type.name,
      code: type.code,
      description: type.description,
      isActive: type.isActive,
    });
    setTypeFormOpen(true);
  }

  async function handleSaveType(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingType(true);
    try {
      const payload = {
        name: typeForm.name,
        code: typeForm.code,
        description: typeForm.description,
        isActive: typeForm.isActive,
      };
      if (typeForm.id) {
        await updateTagType(typeForm.id, payload);
        toast.success("Tag type updated");
      } else {
        const created = await createTagType(payload);
        setSelectedTypeId(created.id);
        toast.success("Tag type created");
      }
      setTypeFormOpen(false);
      setTypeForm(EMPTY_TYPE_FORM);
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to save tag type."
      );
    } finally {
      setSavingType(false);
    }
  }

  async function handleToggleTypeActive(type: TagTypeItem) {
    setBusyId(type.id);
    try {
      await updateTagType(type.id, {
        code: type.code,
        name: type.name,
        description: type.description,
        isActive: !type.isActive,
      });
      toast.success(
        type.isActive ? "Tag type deactivated" : "Tag type activated"
      );
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update tag type."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteType(type: TagTypeItem) {
    setBusyId(type.id);
    try {
      await deleteTagType(type.id);
      if (selectedTypeId === type.id) {
        setSelectedTypeId("all");
      }
      toast.success("Tag type deleted");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete tag type."
      );
    } finally {
      setBusyId(null);
    }
  }

  function openCreateTag() {
    const defaultTypeId =
      selectedTypeId !== "all" ? selectedTypeId : (tagTypes[0]?.id ?? "");
    setTagForm({
      ...EMPTY_TAG_FORM,
      tagTypeId: defaultTypeId,
    });
    setTagFormOpen(true);
  }

  function openEditTag(tag: TagItem) {
    setTagForm({
      id: tag.id,
      tagTypeId: tag.tagTypeId,
      label: tag.label,
      code: tag.code,
      sortOrder: String(tag.sortOrder),
      isDefault: tag.isDefault,
      isActive: tag.isActive,
    });
    setTagFormOpen(true);
  }

  async function handleSaveTag(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingTag(true);
    try {
      const parsedSort = Number.parseInt(tagForm.sortOrder, 10);
      const payload = {
        tagTypeId: tagForm.tagTypeId,
        label: tagForm.label,
        code: tagForm.code || undefined,
        sortOrder: Number.isNaN(parsedSort) ? 0 : Math.max(0, parsedSort),
        isDefault: tagForm.isDefault,
        isActive: tagForm.isActive,
      };
      if (tagForm.id) {
        await updateTag(tagForm.id, payload);
        toast.success("Tag updated");
      } else {
        await createTag(payload);
        toast.success("Tag created");
      }
      setTagFormOpen(false);
      setTagForm(EMPTY_TAG_FORM);
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to save tag."
      );
    } finally {
      setSavingTag(false);
    }
  }

  async function handleToggleTagActive(tag: TagItem) {
    setBusyId(tag.id);
    try {
      await updateTag(tag.id, {
        tagTypeId: tag.tagTypeId,
        label: tag.label,
        code: tag.code,
        sortOrder: tag.sortOrder,
        isDefault: tag.isDefault,
        isActive: !tag.isActive,
      });
      toast.success(tag.isActive ? "Tag deactivated" : "Tag activated");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update tag."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteTag(tag: TagItem) {
    setBusyId(tag.id);
    try {
      await deleteTag(tag.id);
      toast.success("Tag deleted");
      await loadAll();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete tag."
      );
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          <span>Loading tag settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Tag &amp; Category Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage multipurpose tag types and their lookup tags (such as{" "}
          <span className="font-mono text-xs text-foreground">
            TICKET_CATEGORY
          </span>
          ).
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Tag Types Column */}
        <Card className="h-fit min-w-0">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div className="min-w-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="size-4 shrink-0 text-primary" />
                Tag Types
              </CardTitle>
              <CardDescription>
                Groupings for lookup tags
              </CardDescription>
            </div>
            <Button size="sm" onClick={openCreateType} className="shrink-0">
              <Plus className="size-4" />
              New Type
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {typeFormOpen && (
              <form
                onSubmit={handleSaveType}
                className="space-y-3 rounded-xl border border-border bg-muted/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {typeForm.id ? "Edit Tag Type" : "Create Tag Type"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTypeFormOpen(false)}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Close tag type form"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="type-name">Name</Label>
                  <Input
                    id="type-name"
                    placeholder="Ticket Category"
                    value={typeForm.name}
                    onChange={(e) =>
                      setTypeForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="type-code">Code</Label>
                  <Input
                    id="type-code"
                    placeholder="TICKET_CATEGORY"
                    value={typeForm.code}
                    onChange={(e) =>
                      setTypeForm((prev) => ({
                        ...prev,
                        code: e.target.value.toUpperCase(),
                      }))
                    }
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="type-desc">Description</Label>
                  <Input
                    id="type-desc"
                    placeholder="Optional description"
                    value={typeForm.description}
                    onChange={(e) =>
                      setTypeForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={typeForm.isActive}
                    onChange={(e) =>
                      setTypeForm((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                    className="size-4 rounded border-border accent-primary"
                  />
                  Active
                </label>

                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTypeFormOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={savingType}>
                    {savingType && <Loader2 className="size-3.5 animate-spin" />}
                    {typeForm.id ? "Save Changes" : "Create"}
                  </Button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSelectedTypeId("all")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors",
                  selectedTypeId === "all"
                    ? "border-primary bg-primary/8 font-medium text-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-muted/50"
                )}
              >
                <span>All Tag Types</span>
                <Badge variant="secondary">{tags.length}</Badge>
              </button>

              {tagTypes.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                  No tag types yet. Create one (for example{" "}
                  <span className="font-mono">TICKET_CATEGORY</span>) to add
                  tags.
                </p>
              ) : (
                tagTypes.map((type) => {
                  const isSelected = selectedTypeId === type.id;
                  const isBusy = busyId === type.id;
                  return (
                    <div
                      key={type.id}
                      className={cn(
                        "rounded-xl border p-3 transition-colors",
                        isSelected
                          ? "border-primary bg-primary/6"
                          : "border-border bg-card"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTypeId(type.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {type.name}
                            </span>
                            <Badge
                              variant={type.isActive ? "secondary" : "outline"}
                              className="text-[10px]"
                            >
                              {type.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            {type.code} · {type.tagCount}{" "}
                            {type.tagCount === 1 ? "tag" : "tags"}
                          </div>
                          {type.description && (
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                              {type.description}
                            </p>
                          )}
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Edit ${type.name}`}
                            onClick={() => openEditType(type)}
                            disabled={isBusy}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={
                              type.isActive
                                ? `Deactivate ${type.name}`
                                : `Activate ${type.name}`
                            }
                            onClick={() => handleToggleTypeActive(type)}
                            disabled={isBusy}
                          >
                            {type.isActive ? (
                              <Ban className="size-3.5" />
                            ) : (
                              <CheckCircle2 className="size-3.5" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Delete ${type.name}`}
                            onClick={() => handleDeleteType(type)}
                            disabled={isBusy}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tags Column */}
        <Card className="h-fit min-w-0">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div className="min-w-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Tags className="size-4 shrink-0 text-primary" />
                <span className="truncate">
                  {selectedType ? `${selectedType.name} Tags` : "All Tags"}
                </span>
              </CardTitle>
              <CardDescription className="truncate">
                {selectedType
                  ? `Showing tags for ${selectedType.code}`
                  : "Showing tags across all tag types"}
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={openCreateTag}
              disabled={tagTypes.length === 0}
              className="shrink-0"
            >
              <Plus className="size-4" />
              New Tag
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {tagFormOpen && (
              <form
                onSubmit={handleSaveTag}
                className="space-y-3 rounded-xl border border-border bg-muted/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {tagForm.id ? "Edit Tag" : "Create Tag"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTagFormOpen(false)}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Close tag form"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tag-type">Tag Type</Label>
                    <select
                      id="tag-type"
                      value={tagForm.tagTypeId}
                      onChange={(e) =>
                        setTagForm((prev) => ({
                          ...prev,
                          tagTypeId: e.target.value,
                        }))
                      }
                      required
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {tagTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name} ({type.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="tag-label">Label</Label>
                    <Input
                      id="tag-label"
                      placeholder="Hardware"
                      value={tagForm.label}
                      onChange={(e) =>
                        setTagForm((prev) => ({
                          ...prev,
                          label: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="tag-code">Code (optional)</Label>
                    <Input
                      id="tag-code"
                      placeholder="Auto-generated from label"
                      value={tagForm.code}
                      onChange={(e) =>
                        setTagForm((prev) => ({
                          ...prev,
                          code: e.target.value.toLowerCase(),
                        }))
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="tag-sort">Sort Order</Label>
                    <Input
                      id="tag-sort"
                      type="number"
                      min={0}
                      value={tagForm.sortOrder}
                      onChange={(e) =>
                        setTagForm((prev) => ({
                          ...prev,
                          sortOrder: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={tagForm.isDefault}
                      onChange={(e) =>
                        setTagForm((prev) => ({
                          ...prev,
                          isDefault: e.target.checked,
                        }))
                      }
                      className="size-4 rounded border-border accent-primary"
                    />
                    Default for this type
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={tagForm.isActive}
                      onChange={(e) =>
                        setTagForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="size-4 rounded border-border accent-primary"
                    />
                    Active
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTagFormOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={savingTag}>
                    {savingTag && <Loader2 className="size-3.5 animate-spin" />}
                    {tagForm.id ? "Save Changes" : "Create"}
                  </Button>
                </div>
              </form>
            )}

            {visibleTags.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                {tagTypes.length === 0
                  ? "Create a tag type first before adding tags."
                  : "No tags found for this selection."}
              </div>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border">
                {visibleTags.map((tag) => {
                  const isBusy = busyId === tag.id;
                  return (
                    <div
                      key={tag.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {tag.label}
                          </span>
                          {tag.isDefault && (
                            <Badge variant="default" className="text-[10px]">
                              Default
                            </Badge>
                          )}
                          <Badge
                            variant={tag.isActive ? "secondary" : "outline"}
                            className="text-[10px]"
                          >
                            {tag.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                          <span>{tag.code}</span>
                          {tag.type && <span>· {tag.type.code}</span>}
                          <span>· order {tag.sortOrder}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Edit ${tag.label}`}
                          onClick={() => openEditTag(tag)}
                          disabled={isBusy}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={
                            tag.isActive
                              ? `Deactivate ${tag.label}`
                              : `Activate ${tag.label}`
                          }
                          onClick={() => handleToggleTagActive(tag)}
                          disabled={isBusy}
                        >
                          {tag.isActive ? (
                            <Ban className="size-3.5" />
                          ) : (
                            <CheckCircle2 className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Delete ${tag.label}`}
                          onClick={() => handleDeleteTag(tag)}
                          disabled={isBusy}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
