import { ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Pressable } from "@/components/ui/pressable";
import { useToast } from "@/components/ui/toast";
import { useProgress } from "@/components/custom/progress-bar";
import { AuthGaurd } from "@/components/custom/auth-gaurd";
import {
  SearchCriteriaForm,
  toSearchCriteriaValue,
} from "@/components/custom/search-criteria-form";
import { queryClient } from "@/app/_layout";
import {
  getAuthControllerCurrentUserQueryKey,
  useAuthControllerCurrentUser,
} from "@/src/api/seek-api/auth";
import { useUsersControllerUpdateCurrentUser } from "@/src/api/seek-api/users";
import type { SearchCriteriaInputDto } from "@/src/api/seek-api/model";
import { errorToast } from "@/src/utils/error-toast";
import { useSignupState } from "@/src/store/signup-store";
import { afterAuthHref, useAuthRedirect } from "@/src/store/auth-redirect-store";

export default function LookingFor() {
  const { setProgress } = useProgress();
  useEffect(() => {
    setProgress(1);
  }, [setProgress]);

  const router = useRouter();
  const toast = useToast();
  const clearSignupState = useSignupState((state) => state.clear);
  const { data: user, isLoading } = useAuthControllerCurrentUser();
  const { mutate, isPending } = useUsersControllerUpdateCurrentUser();
  const [criteria, setCriteria] = useState(toSearchCriteriaValue());

  const finish = useCallback(() => {
    // Navigate first: clearing the signup state lets the auth layout redirect.
    router.replace(afterAuthHref(useAuthRedirect.getState().pendingHref));
    clearSignupState();
  }, [clearSignupState, router]);

  // Only students get new-home alerts.
  const isStudent = user?.role === "STUDENT";
  useEffect(() => {
    if (user && !isStudent) finish();
  }, [user, isStudent, finish]);

  const save = (searchCriteria: SearchCriteriaInputDto, skip: boolean) =>
    mutate(
      { data: { searchCriteria } },
      {
        onSuccess(updatedUser) {
          queryClient.setQueryData(
            getAuthControllerCurrentUserQueryKey(),
            updatedUser,
          );
          finish();
        },
        onError(error) {
          // Skipping never blocks signup.
          if (skip) finish();
          else errorToast({ toast, data: error.response?.data });
        },
      },
    );

  if (isLoading || (user && !isStudent)) return null;

  return (
    <AuthGaurd>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 32 }}
      >
        <VStack className="gap-8">
          <VStack className="gap-2">
            <Text size="2xl" bold className="text-primary-500">
              What are you looking for?
            </Text>
            <Text className="text-neutral-600">
              We will only alert you about new homes that match. You can change
              this later in Settings.
            </Text>
          </VStack>

          <SearchCriteriaForm value={criteria} onChange={setCriteria} />

          <VStack className="gap-4 items-center">
            <Button
              size="lg"
              className="w-full"
              isDisabled={isPending}
              onPress={() => save(criteria, false)}
            >
              <ButtonText className="text-typography-0">
                {isPending ? "Saving…" : "Save"}
              </ButtonText>
            </Button>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Skip for now"
              disabled={isPending}
              onPress={() => save({}, true)}
              className="h-12 justify-center px-4"
            >
              <Text size="lg" className="text-secondary-700">
                Skip for now
              </Text>
            </Pressable>
          </VStack>
        </VStack>
      </ScrollView>
    </AuthGaurd>
  );
}
