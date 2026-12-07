import { requestApiJson } from "@/lib/api/http";

export interface TagTypeItem {
  id: string;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  tagCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TagItem {
  id: string;
  tagTypeId: string;
  code: string;
  label: string;
  sortOrder: number;
  isDefault: boolean;
  isActive: boolean;
  type: {
    id: string;
    code: string;
    name: string;
    isActive: boolean;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TagTypePayload {
  code: string;
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface TagPayload {
  tagTypeId: string;
  label: string;
  code?: string;
  sortOrder?: number;
  isDefault?: boolean;
  isActive?: boolean;
}

export async function fetchSupportTagTypes(): Promise<TagTypeItem[]> {
  const data = await requestApiJson<{ tagTypes: TagTypeItem[] }>(
    "/support/tag-types"
  );
  return data.tagTypes;
}

export async function createTagType(
  payload: TagTypePayload
): Promise<TagTypeItem> {
  const data = await requestApiJson<{ tagType: TagTypeItem }>(
    "/support/tag-types",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return data.tagType;
}

export async function updateTagType(
  id: string,
  payload: TagTypePayload
): Promise<TagTypeItem> {
  const data = await requestApiJson<{ tagType: TagTypeItem }>(
    `/support/tag-types/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
  return data.tagType;
}

export async function deleteTagType(id: string): Promise<void> {
  await requestApiJson<{ message: string }>(`/support/tag-types/${id}`, {
    method: "DELETE",
  });
}

export async function fetchSupportTags(
  tagTypeId?: string
): Promise<TagItem[]> {
  const query = tagTypeId
    ? `?tagTypeId=${encodeURIComponent(tagTypeId)}`
    : "";
  const data = await requestApiJson<{ tags: TagItem[] }>(
    `/support/tags${query}`
  );
  return data.tags;
}

export async function createTag(payload: TagPayload): Promise<TagItem> {
  const data = await requestApiJson<{ tag: TagItem }>("/support/tags", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.tag;
}

export async function updateTag(
  id: string,
  payload: TagPayload
): Promise<TagItem> {
  const data = await requestApiJson<{ tag: TagItem }>(`/support/tags/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.tag;
}

export async function deleteTag(id: string): Promise<void> {
  await requestApiJson<{ message: string }>(`/support/tags/${id}`, {
    method: "DELETE",
  });
}
