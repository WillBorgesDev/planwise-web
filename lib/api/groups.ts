import { api } from "@/lib/api/axios";
import type {
  Group,
  GroupDetail,
  GroupMember,
  InvitePreview,
  InviteResponse,
} from "@/lib/types";

/** Shape returned by the API (user nested on each member). */
type GroupMemberApi = Omit<GroupMember, "name" | "email"> & {
  name?: string;
  email?: string;
  user?: { name?: string; email?: string };
};

function normalizeGroupMember(member: GroupMemberApi): GroupMember {
  return {
    userId: member.userId,
    name: member.name ?? member.user?.name ?? "",
    email: member.email ?? member.user?.email ?? "",
    role: member.role,
  };
}

export async function getGroups() {
  const { data } = await api.get<Group[]>("/v1/groups");
  return data;
}

export async function getGroup(groupId: string) {
  const { data } = await api.get<Omit<GroupDetail, "members"> & { members: GroupMemberApi[] }>(
    `/v1/groups/${groupId}`,
  );
  return {
    ...data,
    members: data.members.map(normalizeGroupMember),
  } satisfies GroupDetail;
}

export async function createGroup(name: string) {
  const { data } = await api.post<Group>("/v1/groups", { name });
  return data;
}

export async function updateGroup(groupId: string, name: string) {
  const { data } = await api.patch<Group>(`/v1/groups/${groupId}`, { name });
  return data;
}

export async function deleteGroup(groupId: string) {
  await api.delete(`/v1/groups/${groupId}`);
}

export async function createInvite(groupId: string, email?: string) {
  const { data } = await api.post<InviteResponse>(
    `/v1/groups/${groupId}/invites`,
    email ? { email } : {}
  );
  return data;
}

export async function getInvitePreview(token: string) {
  const { data } = await api.get<InvitePreview>(`/v1/groups/invites/${token}`);
  return data;
}

export async function acceptInvite(token: string) {
  const { data } = await api.post<Group>(`/v1/groups/invites/${token}/accept`);
  return data;
}

export async function removeMember(groupId: string, userId: string) {
  await api.delete(`/v1/groups/${groupId}/members/${userId}`);
}
