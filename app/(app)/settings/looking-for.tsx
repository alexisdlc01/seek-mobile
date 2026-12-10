import { useState } from "react";
import { useRouter } from "expo-router";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import {
  ProfilePrimaryButton,
  ProfileScreen,
} from "@/components/custom/profile-screen";
import {
  SearchCriteriaForm,
  type SearchCriteriaValue,
  toSearchCriteriaValue,
} from "@/components/custom/search-criteria-form";
import { queryClient } from "@/app/_layout";
import {
  getAuthControllerCurrentUserQueryKey,
  useAuthControllerCurrentUser,
} from "@/src/api/seek-api/auth";
import { useUsersControllerUpdateCurrentUser } from "@/src/api/seek-api/users";
import { errorToast } from "@/src/utils/error-toast";

export default function LookingForSettings() {
  const router = useRouter();
  const toast = useToast();
  const { data: user } = useAuthControllerCurrentUser();
  const { mutate, isPending } = useUsersControllerUpdateCurrentUser();
  // Local edits; null = follow the server copy.
  const [draft, setDraft] = useState<SearchCriteriaValue | null>(null);
  const value = draft ?? toSearchCriteriaValue(user?.searchCriteria);

  const save = () =>
    mutate(
      { data: { searchCriteria: value } },
      {
        onSuccess(updatedUser) {
          queryClient.setQueryData(
            getAuthControllerCurrentUserQueryKey(),
            updatedUser,
          );
          queryClient.invalidateQueries({
            queryKey: getAuthControllerCurrentUserQueryKey(),
          });
          router.back();
        },
        onError(error) {
          errorToast({ toast, data: error.response?.data });
        },
      },
    );

  return (
    <ProfileScreen title="What I'm looking for" fallbackHref="/(app)/settings/permissions">
      <VStack className="gap-8">
        <Text className="text-neutral-600">
          New home alerts (notifications and emails) only cover homes that
          match.
        </Text>
        <SearchCriteriaForm value={value} onChange={setDraft} />
        <ProfilePrimaryButton
          title="Save"
          onPress={save}
          loading={isPending}
          disabled={!user}
        />
      </VStack>
    </ProfileScreen>
  );
}
