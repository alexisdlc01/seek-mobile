import { AuthRequiredScreen } from "@/components/custom/auth-required";
import { EmptyState, ErrorState, LoadingState } from "@/components/seek/states";
import {
  Badge,
  Card,
  Divider,
  RadioDot,
  SectionTitle,
  SeekButton,
  SeekScreen,
} from "@/components/seek/ui";
import { invalidateHomeQueries, useActiveTenancy } from "@/hooks/use-active-tenancy";
import { useSeekTheme } from "@/hooks/use-seek-theme";
import {
  usePaymentsControllerDispute,
  usePaymentsControllerGetPlan,
  usePaymentsControllerMine,
  usePaymentsControllerPreviewPlan,
  usePaymentsControllerUpdatePlan,
} from "@/src/api/seek-api/payments";
import type { RentPlanFrequency, StudentPaymentDto, UpdateRentPlanDtoFrequency } from "@/src/api/seek-api/model";
import { payWithCheckout } from "@/src/utils/checkout";
import { uploadFile } from "@/src/utils/upload-file";
import * as DocumentPicker from "expo-document-picker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatDate, formatDay, formatInstantDay, formatPence } from "@/src/utils/seek-format";
import {
  errorMessage,
  frequencyLabel,
  nextPayment,
  tenancyTitle,
} from "@/src/utils/tenancy-view";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LockIcon, MinusIcon, PlusIcon } from "lucide-react-native";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

type Draft = {
  frequency: RentPlanFrequency;
  autopay: boolean;
  notifyEveryPayment: boolean;
  remindDaysBefore: number;
};

const PLAN_COPY: Record<RentPlanFrequency, { title: string; months: number; unit: string }> = {
  MONTHLY: { title: "Monthly", months: 1, unit: "/month" },
  SIX_MONTHS: { title: "Half-year", months: 6, unit: "every 6 months" },
  YEARLY: { title: "Full year", months: 12, unit: "once a year" },
};
const PLAN_ORDER: RentPlanFrequency[] = ["MONTHLY", "SIX_MONTHS", "YEARLY"];

export default function RentPlanScreen() {
  return (
    <AuthRequiredScreen
      title="Sign in to manage your rent"
      description="Your rent plan, autopay and payment history live in your account."
    >
      <RentPlan />
    </AuthRequiredScreen>
  );
}

function RentPlan() {
  const router = useRouter();
  const { tenancy: tenancyParam } = useLocalSearchParams<{ tenancy?: string }>();
  const tenancyQuery = useActiveTenancy(tenancyParam);
  const tenancy = tenancyQuery.tenancy;

  if (tenancyQuery.isLoading) {
    return (
      <SeekScreen title="Rent plan" back fallbackHref="/(app)/(tabs)/my-home">
        <LoadingState label="Loading your rent plan…" />
      </SeekScreen>
    );
  }
  if (tenancyQuery.isError && !tenancyQuery.data) {
    return (
      <SeekScreen title="Rent plan" back fallbackHref="/(app)/(tabs)/my-home">
        <ErrorState error={tenancyQuery.error} onRetry={() => tenancyQuery.refetch()} />
      </SeekScreen>
    );
  }
  if (!tenancy) {
    return (
      <SeekScreen title="Rent plan" back fallbackHref="/(app)/(tabs)/my-home">
        <EmptyState
          title="No tenancy yet"
          body="You can choose a rent plan once your landlord has set up your tenancy."
          actionLabel="Back to My home"
          onAction={() => router.navigate("/(app)/(tabs)/my-home")}
        />
      </SeekScreen>
    );
  }
  return <RentPlanContent tenancyId={tenancy._id} title={tenancyTitle(tenancy)} />;
}

function RentPlanContent({ tenancyId, title }: { tenancyId: string; title: string }) {
  const colors = useSeekTheme();
  const queryClient = useQueryClient();
  const planQuery = usePaymentsControllerGetPlan(tenancyId, { query: { retry: 1 } });
  const paymentsQuery = usePaymentsControllerMine({ tenancy: tenancyId }, { query: { retry: 1 } });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [consent, setConsent] = useState(false);
  // Only the frequency changes the schedule; the server works it out the way saving would.
  const previewFrequency = draft && draft.frequency !== planQuery.data?.plan.frequency ? draft.frequency : null;
  const previewQuery = usePaymentsControllerPreviewPlan(
    tenancyId,
    { frequency: previewFrequency ?? "MONTHLY" },
    { query: { enabled: previewFrequency !== null, retry: 1 } },
  );
  const [message, setMessage] = useState<{ tone: "success" | "warning" | "danger"; text: string } | null>(null);

  const refresh = () => invalidateHomeQueries(queryClient);
  const updatePlan = usePaymentsControllerUpdatePlan({
    mutation: {
      onSuccess: () => {
        setDraft(null);
        setConsent(false);
        setMessage({ tone: "success", text: "Rent plan saved." });
        refresh();
      },
      onError: (error) => setMessage({ tone: "danger", text: errorMessage(error) }),
    },
  });
  const [paying, setPaying] = useState(false);
  const [proofFor, setProofFor] = useState<StudentPaymentDto | null>(null);
  const payNow = async (paymentId: string) => {
    setMessage(null);
    setPaying(true);
    try {
      const outcome = await payWithCheckout(paymentId);
      setMessage(
        outcome === "paid"
          ? { tone: "success", text: "Payment received. Your receipt is in your notifications." }
          : outcome === "cancelled"
            ? { tone: "warning", text: "Payment cancelled. Your rent is still due." }
            : { tone: "warning", text: "Your payment hasn't gone through yet. If you were charged, it will show here shortly." },
      );
    } catch (error) {
      setMessage({ tone: "danger", text: errorMessage(error) });
    } finally {
      setPaying(false);
      refresh();
    }
  };

  const plan = planQuery.data;

  if (planQuery.isLoading) {
    return (
      <SeekScreen title="Choose your rent plan" back fallbackHref="/(app)/(tabs)/my-home">
        <LoadingState label="Loading your rent plan…" />
      </SeekScreen>
    );
  }
  if (!plan) {
    return (
      <SeekScreen title="Choose your rent plan" back fallbackHref="/(app)/(tabs)/my-home">
        <ErrorState error={planQuery.error} onRetry={() => planQuery.refetch()} title="Couldn't load your rent plan" />
      </SeekScreen>
    );
  }

  const saved: Draft = {
    frequency: plan.plan.frequency,
    autopay: plan.plan.autopay,
    notifyEveryPayment: plan.plan.notifyEveryPayment,
    remindDaysBefore: plan.plan.remindDaysBefore,
  };
  const current = draft ?? saved;
  const dirty = JSON.stringify(current) !== JSON.stringify(saved);
  const change = (patch: Partial<Draft>) => {
    setMessage(null);
    if (patch.frequency && patch.frequency !== current.frequency) setConsent(false);
    setDraft({ ...current, ...patch });
  };
  // Monthly only: either the law or the landlord offers nothing else.
  const restricted = plan.allowedFrequencies.length === 1;
  // Switching to a plan paid ahead needs the tenant's explicit consent, recorded by the backend.
  const needsConsent = current.frequency !== "MONTHLY" && current.frequency !== saved.frequency;
  const canSave = dirty && !updatePlan.isPending && (!needsConsent || consent);

  const payments = paymentsQuery.data ?? [];
  const next = nextPayment(payments);
  const history = payments
    .filter((item) => item.status === "PAID")
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  const canPay = plan.mode !== "unavailable";
  const bank = plan.bankTransfer;
  const bankReference = (next ?? plan.upcoming[0])?.reference;
  const bankRows: [string, string][] = bank
    ? [
        ["Account name", bank.accountName],
        ["Sort code", bank.sortCode.replace(/(\d{2})(?=\d)/g, "$1-")],
        ["Account number", bank.accountNumber],
        ...(bankReference ? ([["Reference", bankReference]] as [string, string][]) : []),
      ]
    : [];
  const noticeColors = message
    ? message.tone === "success"
      ? { bg: colors.successBg, fg: colors.success }
      : message.tone === "warning"
        ? { bg: colors.warningBg, fg: colors.warning }
        : { bg: colors.dangerBg, fg: colors.danger }
    : null;

  return (
    <SeekScreen
      title="Choose your rent plan"
      subtitle={`${title} · your share ${formatPence(plan.monthlyRent)} a month`}
      back
      fallbackHref="/(app)/(tabs)/my-home"
      footer={
        <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.line }]}>
          <SeekButton
            label={
              updatePlan.isPending
                ? "Saving…"
                : dirty
                  ? `Confirm ${PLAN_COPY[current.frequency].title.toLowerCase()} plan${current.autopay ? " with autopay" : ""}`
                  : "Plan up to date"
            }
            variant={canSave ? "primary" : "secondary"}
            onPress={
              canSave
                ? () => updatePlan.mutate({ tenancyId, data: { ...current, frequency: current.frequency as UpdateRentPlanDtoFrequency, ...(needsConsent ? { consent: true } : {}) } })
                : undefined
            }
          />
          <Text style={[styles.footerNote, { color: colors.mutedText }]}>
            No fees for students. Change your plan any time.
          </Text>
        </View>
      }
    >
      {message && noticeColors ? (
        <Card style={{ backgroundColor: noticeColors.bg, borderColor: "transparent" }}>
          <Text accessibilityRole="alert" style={[styles.noticeText, { color: noticeColors.fg }]}>
            {message.text}
          </Text>
        </Card>
      ) : null}

      <Card
        style={{
          backgroundColor: restricted ? colors.warningBg : colors.successBg,
          borderColor: "transparent",
        }}
      >
        <Text style={[styles.noticeText, { color: restricted ? colors.warning : colors.success }]}>
          {restricted
            ? (plan.restrictionReason ?? "This landlord only offers monthly rent.")
            : "Paying ahead is optional and always your choice, never required. You can always pay monthly."}
        </Text>
      </Card>

      <View style={styles.section}>
        {PLAN_ORDER.map((frequency) => {
          const copy = PLAN_COPY[frequency];
          const locked = !plan.allowedFrequencies.includes(frequency);
          const selected = current.frequency === frequency;
          return (
            <Pressable
              key={frequency}
              accessibilityRole="radio"
              accessibilityLabel={`${copy.title} plan`}
              accessibilityState={{ selected, disabled: locked }}
              disabled={locked}
              onPress={() => change({ frequency })}
              style={[
                styles.plan,
                {
                  backgroundColor: colors.surface,
                  borderColor: selected ? colors.accent : colors.line,
                  opacity: locked ? 0.55 : 1,
                },
              ]}
            >
              {locked ? <LockIcon color={colors.mutedText} size={20} /> : <RadioDot selected={selected} />}
              <View style={styles.flex}>
                <Text style={[styles.planTitle, { color: colors.text }]}>{copy.title}</Text>
                <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                  {locked ? "Not allowed for this home" : copy.unit}
                </Text>
              </View>
              <Text style={[styles.planPrice, { color: colors.text }]}>
                {formatPence(plan.monthlyRent * copy.months)}
              </Text>
            </Pressable>
          );
        })}
        {needsConsent ? (
          <Card style={styles.settings}>
            <View style={styles.settingRow}>
              <Text style={[styles.flex, styles.planUnit, { color: colors.text }]}>{plan.consentText}</Text>
              <Switch
                accessibilityLabel="I agree that paying ahead is my own choice"
                value={consent}
                onValueChange={setConsent}
                trackColor={{ true: colors.accent, false: colors.lineStrong }}
              />
            </View>
          </Card>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionTitle>How you pay</SectionTitle>
        <View style={styles.modes}>
          {[
            { value: true, title: "Autopay", note: plan.plan.autopay && !plan.autopayCardSaved ? "Pay your next rent once with a card to turn on Autopay." : "Charged on the due date. Receipt in the app." },
            { value: false, title: "Remind me", note: "You pay each time, one tap." },
          ].map((mode) => (
            <Pressable
              key={mode.title}
              accessibilityRole="radio"
              accessibilityLabel={mode.title}
              accessibilityState={{ selected: current.autopay === mode.value }}
              onPress={() => change({ autopay: mode.value })}
              style={[
                styles.mode,
                {
                  backgroundColor: current.autopay === mode.value ? colors.tint : colors.surface,
                  borderColor: current.autopay === mode.value ? colors.accent : colors.line,
                },
              ]}
            >
              <Text style={[styles.planTitle, { color: colors.text }]}>{mode.title}</Text>
              <Text style={[styles.planUnit, { color: colors.mutedText }]}>{mode.note}</Text>
            </Pressable>
          ))}
        </View>
        <Card style={styles.settings}>
          <View style={styles.settingRow}>
            <View style={styles.flex}>
              <Text style={[styles.planTitle, { color: colors.text }]}>Notify me every payment</Text>
              <Text style={[styles.planUnit, { color: colors.mutedText }]}>A message each time rent is taken or paid.</Text>
            </View>
            <Switch
              accessibilityLabel="Notify me every payment"
              value={current.notifyEveryPayment}
              onValueChange={(value) => change({ notifyEveryPayment: value })}
              trackColor={{ true: colors.accent, false: colors.lineStrong }}
            />
          </View>
          <Divider />
          <View style={styles.settingRow}>
            <View style={styles.flex}>
              <Text style={[styles.planTitle, { color: colors.text }]}>Remind me before it&apos;s due</Text>
              <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                {current.remindDaysBefore === 0
                  ? "On the day"
                  : `${current.remindDaysBefore} ${current.remindDaysBefore === 1 ? "day" : "days"} before`}
              </Text>
            </View>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fewer days"
                hitSlop={8}
                onPress={() => change({ remindDaysBefore: Math.max(0, current.remindDaysBefore - 1) })}
                style={[styles.stepButton, { borderColor: colors.lineStrong }]}
              >
                <MinusIcon color={colors.text} size={16} />
              </Pressable>
              <Text style={[styles.stepValue, { color: colors.text }]}>{current.remindDaysBefore}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="More days"
                hitSlop={8}
                onPress={() => change({ remindDaysBefore: Math.min(14, current.remindDaysBefore + 1) })}
                style={[styles.stepButton, { borderColor: colors.lineStrong }]}
              >
                <PlusIcon color={colors.text} size={16} />
              </Pressable>
            </View>
          </View>
        </Card>
      </View>

      {previewFrequency ? (
        <View style={styles.section}>
          <SectionTitle hint="Preview · not saved yet">
            {`Upcoming on the ${PLAN_COPY[previewFrequency].title.toLowerCase()} plan`}
          </SectionTitle>
          <Card style={styles.list}>
            {previewQuery.isLoading ? (
              <LoadingState label="Working out your payments…" />
            ) : previewQuery.isError && !previewQuery.data ? (
              <ErrorState error={previewQuery.error} onRetry={() => previewQuery.refetch()} title="Couldn't preview this plan" />
            ) : !previewQuery.data?.length ? (
              <Text style={[styles.empty, { color: colors.mutedText }]}>Nothing scheduled.</Text>
            ) : (
              previewQuery.data.map((item, index) => (
                <View key={item.dueDate}>
                  {index > 0 ? <Divider /> : null}
                  <View style={styles.scheduleRow}>
                    <View style={styles.flex}>
                      <Text style={[styles.planTitle, { color: colors.text }]}>{formatDate(item.dueDate)}</Text>
                      {item.coversMonths > 1 ? (
                        <Text style={[styles.planUnit, { color: colors.mutedText }]}>Covers {item.coversMonths} months</Text>
                      ) : null}
                      {item.holdingDepositCredit ? (
                        <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                          Holding deposit {formatPence(item.holdingDepositCredit)} applied to first rent
                        </Text>
                      ) : null}
                      {item.status === "LATE" || item.status === "FAILED" ? (
                        <Text style={[styles.planUnit, { color: colors.danger }]}>
                          {item.status === "LATE" ? "Overdue" : "Last attempt failed"}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={[styles.planPrice, { color: colors.text }]}>{formatPence(item.amount)}</Text>
                  </View>
                </View>
              ))
            )}
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionTitle hint={plan.mode === "simulated" ? "Test mode · no real money" : undefined}>
          {previewFrequency ? "Upcoming on your current plan" : "Upcoming"}
        </SectionTitle>
        <Card style={styles.list}>
          {plan.upcoming.length === 0 ? (
            <Text style={[styles.empty, { color: colors.mutedText }]}>Nothing scheduled.</Text>
          ) : (
            plan.upcoming.map((item, index) => {
              const flagged = !!item.lateFlaggedAt && !item.lateResolvedAt;
              const disputeStatus = item.dispute?.status;
              const deposit = (item.kind as string) === "DEPOSIT";
              const canProve = !deposit && (flagged || item.status === "LATE") && disputeStatus !== "OPEN";
              const depositByCard = (plan as { depositByCard?: boolean }).depositByCard !== false;
              return (
              <View key={item._id}>
                {index > 0 ? <Divider /> : null}
                <View style={styles.scheduleRow}>
                  <View style={styles.flex}>
                    <Text style={[styles.planTitle, { color: colors.text }]}>
                      {deposit ? "Deposit · " : ""}
                      {formatDay(item.dueDate)}
                    </Text>
                    {deposit && !depositByCard ? (
                      <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                        Pay by bank transfer. Your landlord confirms it.
                      </Text>
                    ) : null}
                    {item.reference ? (
                      <Text selectable style={[styles.planUnit, { color: colors.mutedText }]}>
                        Ref {item.reference}
                      </Text>
                    ) : null}
                    {item.holdingDepositCredit ? (
                      <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                        Holding deposit {formatPence(item.holdingDepositCredit)} applied to first rent
                      </Text>
                    ) : null}
                    {item.status === "LATE" || item.status === "FAILED" ? (
                      <Text style={[styles.planUnit, { color: colors.danger }]}>
                        {item.status === "LATE" ? "Overdue" : "Last attempt failed"}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.planPrice, { color: colors.text }]}>{formatPence(item.amount)}</Text>
                  {(deposit ? depositByCard && item.status !== "PAID" : next?._id === item._id) && !flagged ? (
                    <SeekButton
                      label={paying ? "Paying…" : "Pay now"}
                      compact
                      onPress={canPay && !paying ? () => payNow(item._id) : undefined}
                    />
                  ) : null}
                </View>
                {flagged || canProve || disputeStatus === "OPEN" || disputeStatus === "REJECTED" ? (
                  <View style={styles.rowExtra}>
                    {flagged ? (
                      <View style={[styles.banner, { backgroundColor: colors.warningBg }]}>
                        <Text style={[styles.noticeText, { color: colors.warning }]}>
                          Your landlord says this rent hasn&apos;t arrived
                        </Text>
                      </View>
                    ) : null}
                    {disputeStatus === "OPEN" || disputeStatus === "REJECTED" ? (
                      <View
                        style={[
                          styles.banner,
                          { backgroundColor: disputeStatus === "OPEN" ? colors.tint : colors.dangerBg },
                        ]}
                      >
                        <Text
                          style={[styles.noticeText, { color: disputeStatus === "OPEN" ? colors.onTint : colors.danger }]}
                        >
                          {disputeStatus === "OPEN"
                            ? "Your landlord and Seek are checking it"
                            : "Your landlord hasn't found the transfer"}
                        </Text>
                      </View>
                    ) : null}
                    {flagged ? (
                      <SeekButton
                        label={paying ? "Paying…" : "Pay now"}
                        disabled={!canPay || paying}
                        onPress={() => payNow(item._id)}
                      />
                    ) : null}
                    {canProve ? (
                      <SeekButton
                        label="I've paid — send proof"
                        variant="secondary"
                        onPress={() => setProofFor(item)}
                      />
                    ) : null}
                  </View>
                ) : null}
              </View>
              );
            })
          )}
        </Card>
        {!canPay ? (
          <Text style={[styles.planUnit, { color: colors.mutedText }]}>
            Rent payments are paused for now. Please try again later.
          </Text>
        ) : null}
      </View>

      {bank || plan.bankTransferInstructions ? (
        <View style={styles.section}>
          <SectionTitle>Pay by bank transfer</SectionTitle>
          <Card>
            {bankRows.map(([label, value]) => (
              <View key={label} style={styles.bankRow}>
                <Text style={[styles.planUnit, { color: colors.mutedText }]}>{label}</Text>
                <Text selectable style={[styles.planTitle, { color: colors.text }]}>
                  {value}
                </Text>
              </View>
            ))}
            {bank ? (
              <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                Press and hold a detail to copy it.
              </Text>
            ) : null}
            {plan.bankTransferInstructions ? (
              <Text selectable style={[styles.bankInstructions, { color: colors.text }]}>
                {plan.bankTransferInstructions}
              </Text>
            ) : null}
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionTitle hint={frequencyLabel(saved.frequency)}>Payment history</SectionTitle>
        <Card style={styles.list}>
          {paymentsQuery.isLoading ? (
            <LoadingState label="Loading payments…" />
          ) : paymentsQuery.isError && !paymentsQuery.data ? (
            <ErrorState error={paymentsQuery.error} onRetry={() => paymentsQuery.refetch()} title="Couldn't load your payments" />
          ) : history.length === 0 ? (
            <Text style={[styles.empty, { color: colors.mutedText }]}>No payments yet.</Text>
          ) : (
            history.map((item, index) => (
              <View key={item._id}>
                {index > 0 ? <Divider /> : null}
                <View style={styles.scheduleRow}>
                  <View style={styles.flex}>
                    <Text style={[styles.planTitle, { color: colors.text }]}>{formatDate(item.dueDate)}</Text>
                    <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                      {item.paidAt ? `Paid ${formatInstantDay(item.paidAt)}` : "Paid"}
                    </Text>
                    {item.holdingDepositCredit ? (
                      <Text style={[styles.planUnit, { color: colors.mutedText }]}>
                        Holding deposit {formatPence(item.holdingDepositCredit)} applied to first rent
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.planPrice, { color: colors.text }]}>{formatPence(item.amount)}</Text>
                  {item.refundedAt ? (
                    <Badge
                      label={item.refundedAmount < item.amount ? `Partially refunded · ${formatPence(item.refundedAmount)}` : "Refunded"}
                      tone="neutral"
                    />
                  ) : (
                    <Badge label="Paid" tone="success" />
                  )}
                </View>
              </View>
            ))
          )}
        </Card>
      </View>
      <ProofSheet
        payment={proofFor}
        onClose={() => setProofFor(null)}
        onSent={() => {
          setProofFor(null);
          setMessage({ tone: "success", text: "Proof sent. Your landlord and Seek will check it." });
          refresh();
        }}
      />
    </SeekScreen>
  );
}

function ProofSheet({
  payment,
  onClose,
  onSent,
}: {
  payment: StudentPaymentDto | null;
  onClose: () => void;
  onSent: () => void;
}) {
  const colors = useSeekTheme();
  const { bottom } = useSafeAreaInsets();
  const dispute = usePaymentsControllerDispute();
  const [note, setNote] = useState("");
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setNote("");
    setFile(null);
    setError(null);
  };
  const close = () => {
    if (busy) return;
    reset();
    onClose();
  };
  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["image/*", "application/pdf"],
      copyToCacheDirectory: true,
    });
    if (!result.canceled) setFile(result.assets[0]);
  };
  const send = async () => {
    if (!payment || !note.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const proofKey = file
        ? (
            await uploadFile({
              uri: file.uri,
              mimeType: file.mimeType ?? "application/pdf",
              name: `${payment._id}-proof-${Date.now()}`,
              folder: "private",
            })
          ).key
        : undefined;
      await dispute.mutateAsync({ id: payment._id, data: { note: note.trim(), proofKey } });
      reset();
      onSent();
    } catch (err) {
      setError(errorMessage(err, "We couldn't send that. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={payment !== null} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.sheetWrap}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={close} />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: 16 + bottom }]}>
          <Text accessibilityRole="header" style={[styles.planTitle, { color: colors.text }]}>
            Send proof of payment
          </Text>
          {payment ? (
            <Text style={[styles.planUnit, { color: colors.mutedText }]}>
              {`${formatPence(payment.amount)} due ${formatDay(payment.dueDate)} · Ref ${payment.reference}`}
            </Text>
          ) : null}
          <TextInput
            accessibilityLabel="When and how you paid"
            placeholder="When and how you paid, e.g. bank transfer on 3 March"
            placeholderTextColor={colors.mutedText}
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={1000}
            editable={!busy}
            selectionColor={colors.accent}
            style={[styles.input, { color: colors.text, backgroundColor: colors.input, borderColor: colors.lineStrong }]}
          />
          <SeekButton
            label={file ? `Change file · ${file.name}` : "Add a photo or PDF (optional)"}
            variant="secondary"
            disabled={busy}
            onPress={() => void pick()}
          />
          {error ? (
            <Text accessibilityRole="alert" style={[styles.noticeText, { color: colors.danger }]}>
              {error}
            </Text>
          ) : null}
          <SeekButton
            label={busy ? "Sending…" : "Send proof"}
            disabled={!note.trim() || busy}
            onPress={() => void send()}
          />
          <SeekButton label="Cancel" variant="secondary" disabled={busy} onPress={close} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  noticeText: { fontSize: 13, lineHeight: 19, fontWeight: "600" },
  section: { gap: 8 },
  plan: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  planTitle: { fontSize: 15, fontWeight: "700" },
  planUnit: { fontSize: 12.5, lineHeight: 17 },
  planPrice: { fontSize: 17, fontWeight: "700" },
  modes: { flexDirection: "row", gap: 10 },
  mode: {
    flex: 1,
    gap: 2,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  settings: { padding: 0, gap: 0, overflow: "hidden" },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepValue: { minWidth: 18, fontSize: 16, fontWeight: "700", textAlign: "center" },
  list: { padding: 0, gap: 0, overflow: "hidden" },
  empty: { fontSize: 13.5, padding: 16 },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  footer: { padding: 16, gap: 8, borderTopWidth: 1 },
  footerNote: { fontSize: 12, textAlign: "center" },
  bankInstructions: { fontSize: 13.5, lineHeight: 20 },
  bankRow: { gap: 2 },
  rowExtra: { gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  banner: { borderRadius: 10, padding: 10 },
  sheetWrap: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: { gap: 12, padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
    textAlignVertical: "top",
  },
});
