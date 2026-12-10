import { queryClient } from "@/app/_layout";
import { useSeekTheme } from "@/hooks/use-seek-theme";
import { shareListing } from "@/components/links";
import { LikeButton } from "@/components/custom/like-button";
import { ErrorState } from "@/components/seek/states";
import { Loader } from "@/components/custom/loader";
import { ScrollDots } from "@/components/custom/scroll-dots";
import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Image } from "@/components/ui/image";
import { ArrowLeftIcon, Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { VStack } from "@/components/ui/vstack";
import { useLike, useUnlike } from "@/hooks/like";
import {
  useAuthRequiredAction,
  useIsAuthenticated,
} from "@/components/custom/auth-required";
import { useApplicationControllerGetAllMyApplications } from "@/src/api/seek-api/application";
import {
  getListingsControllerGetAllVerifiedListingsQueryKey,
  useListingsControllerGetById,
} from "@/src/api/seek-api/listings";
import type {
  Step4ItemDto,
  Listing,
} from "@/src/api/seek-api/model";
import { useUsersControllerDocumentTypes } from "@/src/api/seek-api/users";
import { CLOSED_STAGES, reapplyFrom } from "@/src/utils/application-invite";
import { errorToast } from "@/src/utils/error-toast";
import { formatInstantDate } from "@/src/utils/seek-format";
import {
  formatAddress,
  formatAmenity,
  formatFurnishingStatus,
  formatListingDate,
  formatMonthlyRent,
  formatPropertyType,
  normalizeListingToken,
} from "@/src/utils/listing-format";
import { isAxiosError } from "axios";
import { useFocusEffect } from "@react-navigation/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  AlarmSmokeIcon,
  BathIcon,
  BedDoubleIcon,
  BikeIcon,
  Building2Icon,
  CalendarDaysIcon,
  FlowerIcon,
  HouseIcon,
  LucideIcon,
  Maximize2Icon,
  ParkingSquareIcon,
  Share2Icon,
  SofaIcon,
  TvIcon,
  UsersIcon,
  WashingMachineIcon,
  WifiIcon,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  LayoutChangeEvent,
  ScrollView,
  StatusBar,
  ViewToken,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useListingLiked } from "@/hooks/use-listing-liked";

export default function DetailsScreen() {
  const colors = useSeekTheme();
  const [galleryWidth, setGalleryWidth] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const [savedOverride, setSavedOverride] = useState<boolean | null>(null);
  // This screen stays mounted underneath later routes. Local params prevent a
  // chat's dynamic `id` from being mistaken for a listing id.
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
  const galleryHeight = Math.min(520, Math.max(390, windowHeight * 0.48));
  const toast = useToast();
  const isAuthenticated = useIsAuthenticated();
  const requireSaveAuth = useAuthRequiredAction("save listings");
  const requireApplyAuth = useAuthRequiredAction("apply for this property");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useListingsControllerGetById(id, {
    query: {
      initialData: () =>
        queryClient
          .getQueryData<Listing[]>(
            getListingsControllerGetAllVerifiedListingsQueryKey(),
          )
          ?.find((listing) => listing._id === id),
    },
  });

  const { mutate: like, isPending: isLiking } = useLike();
  const { mutate: unlike, isPending: isUnliking } = useUnlike();
  const { data: applications } = useApplicationControllerGetAllMyApplications({
    query: { enabled: isAuthenticated },
  });
  const {
    data: uploadedDocuments,
    isError: documentsError,
    isLoading: isCheckingDocuments,
    refetch: refetchDocuments,
  } = useUsersControllerDocumentTypes({
    query: { enabled: isAuthenticated },
  });
  // Backend `closed` (let/closed listing) is not in the generated types yet.
  const closed = (data as { closed?: boolean } | undefined)?.closed === true;
  const complianceComplete =
    (data as { complianceComplete?: boolean } | undefined)?.complianceComplete === true;
  // A draft (not sent yet) can still be finished on the Apply screen.
  const hasApplied = Boolean(
    id &&
      applications?.some(
        (application) =>
          application.listing?._id === id &&
          application.stage !== "NOT_SENT" &&
          !CLOSED_STAGES.includes(application.stage),
      ),
  );

  const reapplyDate = (applications ?? [])
    .filter((application) => application.listing?._id === id)
    .map(reapplyFrom)
    .reduce<Date | null>((latest, date) => (date && (!latest || date > latest) ? date : latest), null);

  const photos = useMemo(
    () => data?.photos?.filter((photo) => Boolean(photo)) ?? [],
    [data?.photos],
  );
  // The generated Listing type says string[], the API returns {name, desc, required}.
  const requirements = (data?.requirements ?? []) as unknown as Step4ItemDto[];
  // The server decides what this home needs (aliases and "no guarantor" included).
  const missingDocuments = useMemo(() => {
    const have = new Set<string>(uploadedDocuments?.data ?? []);
    return (data?.requiredDocuments ?? [])
      .filter((doc) => !doc.types.some((type) => have.has(type)))
      .map((doc) => doc.label);
  }, [data?.requiredDocuments, uploadedDocuments?.data]);

  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle(photos.length > 0 ? "light-content" : "dark-content", true);
      return () => StatusBar.setBarStyle("dark-content", true);
    }, [photos.length]),
  );

  const serverSaved = useListingLiked(data?._id);
  const isSaved = isAuthenticated ? (savedOverride ?? serverSaved) : false;
  const isSaving = isLiking || isUnliking;

  useEffect(() => {
    setSavedOverride(null);
    setImageIndex(0);
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) setSavedOverride(null);
  }, [isAuthenticated]);

  const notFound = isError && !data && isAxiosError(error) && error.response?.status === 404;

  useEffect(() => {
    if (!notFound) return;

    errorToast({
      toast,
      data: { message: "Unable to find listing.", statusCode: -1 },
    });
    router.replace("/(app)/(tabs)/map");
  }, [notFound, router, toast]);

  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<string>[] }) => {
      const nextIndex = viewableItems[0]?.index;
      if (typeof nextIndex === "number") setImageIndex(nextIndex);
    },
    [],
  );

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.navigate("/(app)/(tabs)/map");
    }
  }

  function handleShare() {
    if (!data) return;
    void shareListing({ id: data._id, title: data.propertyTitle });
  }

  function handleLike() {
    if (!requireSaveAuth()) return;
    if (!data || isSaving) return;

    const previous = isSaved;
    setSavedOverride(true);
    like(
      { id: data._id },
      {
        onError(error) {
          setSavedOverride(previous);
          errorToast({ toast, data: error.response?.data });
        },
      },
    );
  }

  function handleUnlike() {
    if (!requireSaveAuth()) return;
    if (!data || isSaving) return;

    const previous = isSaved;
    setSavedOverride(false);
    unlike(
      { id: data._id },
      {
        onError(error) {
          setSavedOverride(previous);
          errorToast({ toast, data: error.response?.data });
        },
      },
    );
  }

  function handleApply() {
    if (!requireApplyAuth()) return;
    if (closed || !data || hasApplied || reapplyDate || isCheckingDocuments) return;

    if (documentsError) {
      Alert.alert(
        "Unable to check documents",
        "Seek needs to verify your uploaded documents before you can apply.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Try Again",
            onPress: () => void refetchDocuments(),
          },
        ],
      );
      return;
    }

    if (missingDocuments.length > 0) {
      Alert.alert(
        "Documents required",
        `Upload the following before applying: ${missingDocuments.join(", ")}.`,
        [
          { text: "Not Now", style: "cancel" },
          {
            text: "Upload Documents",
            onPress: () => router.push("/(app)/personal-info"),
          },
        ],
      );
      return;
    }

    router.push({ pathname: "/(app)/apply", params: { listingId: data._id } });
  }

  const regularBedrooms = Math.max(
    0,
    (data?.bedroomsCount ?? 0) - (data?.enSuiteBedroomCount ?? 0),
  );

  return (
    <Box className="flex-1" style={{ backgroundColor: colors.background }}>
      <Loader isLoading={isLoading && !data}>
        {data ? (
          <>
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ paddingBottom: 108 + insets.bottom }}
              showsVerticalScrollIndicator={false}
            >
              <Box
                className="overflow-hidden"
                style={{ height: galleryHeight, backgroundColor: colors.surface }}
                onLayout={(event: LayoutChangeEvent) =>
                  setGalleryWidth(event.nativeEvent.layout.width)
                }
              >
                {photos.length > 0 ? (
                  <FlatList
                    data={photos}
                    decelerationRate="fast"
                    disableIntervalMomentum
                    horizontal
                    keyExtractor={(photo, index) => `${photo}-${index}`}
                    onViewableItemsChanged={handleViewableItemsChanged}
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    snapToAlignment="start"
                    viewabilityConfig={{ viewAreaCoveragePercentThreshold: 51 }}
                    renderItem={({ item }) => (
                      <Box
                        className="h-full"
                        style={{ width: galleryWidth || windowWidth }}
                      >
                        <Image
                          alt="Property photo"
                          resizeMode="cover"
                          size="full"
                          source={{ uri: item }}
                        />
                      </Box>
                    )}
                  />
                ) : (
                  <Box
                    className="h-full w-full items-center justify-center"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <Building2Icon color={colors.mutedText} size={64} />
                    <Text className="mt-3 font-medium text-neutral-700">
                      No photos available
                    </Text>
                  </Box>
                )}

                <Box className="absolute bottom-12 left-0 right-0" pointerEvents="none">
                  <ScrollDots
                    activeColor="#FFFFFF"
                    inactiveColor="rgba(255,255,255,0.48)"
                    total={photos.length}
                    value={imageIndex}
                  />
                </Box>

                {photos.length > 0 ? (
                  <Box className="absolute bottom-11 right-4 rounded-full bg-black/55 px-3 py-1.5">
                    <Text className="text-xs font-semibold text-white">
                      {imageIndex + 1} / {photos.length}
                    </Text>
                  </Box>
                ) : null}
              </Box>

              <VStack
                className="-mt-7 gap-7 rounded-t-[32px] px-5 pb-8 pt-7"
                style={{ backgroundColor: colors.background }}
              >
                <VStack className="gap-3">
                  <Text className="text-3xl font-bold leading-9 text-primary-500">
                    {data.propertyTitle}
                  </Text>
                  <Text className="text-base leading-6 text-neutral-600">
                    {formatAddress(data)}
                  </Text>
                  {/* s.92B Antisocial Behaviour etc. (Scotland) Act 2004: Scottish adverts show the landlord registration number. */}
                  {data.nation === "SCOTLAND" && data.landlordRegistration ? (
                    <Text className="text-sm text-neutral-600">
                      Landlord registration: {data.landlordRegistration}
                    </Text>
                  ) : data.nation === "SCOTLAND" && data.landlordRegistrationPending ? (
                    <Text className="text-sm text-neutral-600">Landlord registration pending</Text>
                  ) : null}
                  {complianceComplete ? (
                    <Box
                      accessible
                      accessibilityLabel={`Safety documents provided. ${COMPLIANCE_HINT}`}
                      className="self-start rounded-full px-3 py-1"
                      style={{ backgroundColor: colors.surface }}
                    >
                      <Text className="text-xs font-semibold" style={{ color: colors.accent }}>
                        Safety documents provided
                      </Text>
                    </Box>
                  ) : null}
                  <Text className="pt-1 text-2xl font-bold text-primary-500">
                    £{Math.round(data.monthlyRent / Math.max(1, data.numOfPeople || 1))} pcm each
                  </Text>
                  <Text className="text-sm text-neutral-600">
                    {formatMonthlyRent(data.monthlyRent)} total
                    {data.billsIncluded ? " · Bills included" : ""}
                  </Text>
                </VStack>

                <HStack className="gap-2">
                  <QuickStat
                    icon={BedDoubleIcon}
                    label={`${data.bedroomsCount} ${data.bedroomsCount === 1 ? "bed" : "beds"}`}
                  />
                  <QuickStat
                    icon={BathIcon}
                    label={`${data.bathrooms} ${data.bathrooms === 1 ? "bath" : "baths"}`}
                  />
                  <QuickStat icon={Maximize2Icon} label={`${data.sizeSqMeters} m²`} />
                  <QuickStat icon={UsersIcon} label={`${data.numOfPeople} max`} />
                </HStack>

                {data.propertyDesc?.trim() ? (
                  <Section title="About this home">
                    <Text className="text-base leading-6 text-neutral-700">
                      {data.propertyDesc.trim()}
                    </Text>
                  </Section>
                ) : null}

                {requirements.length > 0 ? (
                  <Section title="Landlord's requirements">
                    {requirements.map((req, index) => (
                      <VStack key={`${req.name}-${index}`} className="gap-0.5">
                        <Text className="text-base font-semibold text-neutral-800">
                          {req.name} · {req.required ? "Required" : "Optional"}
                        </Text>
                        {req.desc?.trim() ? (
                          <Text className="text-base leading-6 text-neutral-700">{req.desc.trim()}</Text>
                        ) : null}
                      </VStack>
                    ))}
                  </Section>
                ) : null}

                {data.floorPlanImage ? (
                  <Section title="Floor plan">
                    <Box
                      className="h-64 overflow-hidden rounded-2xl"
                      style={{ backgroundColor: colors.surface }}
                    >
                      <Image
                        alt="Floor plan"
                        resizeMode="contain"
                        size="full"
                        source={{ uri: data.floorPlanImage }}
                      />
                    </Box>
                  </Section>
                ) : null}

                {data.videoTourLink?.startsWith("https://") ? (
                  <Section title="Video tour">
                    <Button
                      className="h-12 rounded-full bg-primary-500"
                      onPress={() => void Linking.openURL(data.videoTourLink)}
                    >
                      <ButtonText className="font-bold text-typography-0">
                        Watch video tour
                      </ButtonText>
                    </Button>
                  </Section>
                ) : null}

                <Section title="Property details">
                  <Box className="flex-row flex-wrap justify-between gap-y-3">
                    <DetailItem
                      icon={HouseIcon}
                      label="Property type"
                      value={formatPropertyType(data.propertyType)}
                    />
                    <DetailItem
                      icon={BedDoubleIcon}
                      label="Bedrooms"
                      value={`${regularBedrooms} regular • ${data.enSuiteBedroomCount} ensuite`}
                    />
                    <DetailItem
                      icon={Building2Icon}
                      label="Deposit"
                      value={`£${new Intl.NumberFormat("en-GB").format(data.securityDeposit)}`}
                    />
                    <DetailItem
                      icon={SofaIcon}
                      label="Furnishing"
                      value={formatFurnishingStatus(data.furnishingStatus)}
                    />
                    <DetailItem
                      icon={AlarmSmokeIcon}
                      label="EPC rating"
                      value={data.epcRating || "Not specified"}
                    />
                    <DetailItem
                      icon={CalendarDaysIcon}
                      label="Available from"
                      value={formatListingDate(data.availableFrom)}
                    />
                  </Box>
                </Section>

                {data.amenities?.length > 0 ? (
                  <Section title="Amenities">
                    {/* Wrap rather than scroll sideways, so every amenity is visible. */}
                    <Box className="flex-row flex-wrap justify-between gap-y-3">
                      {data.amenities.map((amenity, index) => (
                        <AmenityInfo
                          amenity={amenity}
                          key={`${amenity}-${index}`}
                        />
                      ))}
                    </Box>
                  </Section>
                ) : null}
              </VStack>
            </ScrollView>

            <HStack
              className="absolute left-0 right-0 z-30 items-center justify-between px-4"
              pointerEvents="box-none"
              style={{ top: insets.top + 10 }}
            >
              <Pressable
                accessibilityLabel="Go back"
                accessibilityRole="button"
                className="h-12 w-12 items-center justify-center rounded-full bg-primary-500/90"
                hitSlop={8}
                onPress={handleBack}
              >
                <Icon as={ArrowLeftIcon} className="text-white" size="xl" />
              </Pressable>

              <HStack className="gap-2">
                <Pressable
                  accessibilityLabel="Share listing"
                  accessibilityRole="button"
                  className="h-12 w-12 items-center justify-center rounded-full bg-primary-500/90"
                  hitSlop={8}
                  onPress={handleShare}
                >
                  <Share2Icon color="white" size={23} />
                </Pressable>
                <LikeButton
                  activeColor="white"
                  containerClassName="h-12 w-12 bg-primary-500/90 p-0"
                  disabled={isSaving}
                  iconColor="white"
                  like={handleLike}
                  liked={isSaved}
                  size={24}
                  unlike={handleUnlike}
                />
              </HStack>
            </HStack>

            <HStack
              className="absolute bottom-0 left-0 right-0 border-t border-black/10 px-4 pt-3"
              style={{
                backgroundColor: colors.background,
                paddingBottom: Math.max(insets.bottom, 12),
              }}
            >
              <Button
                className="h-14 flex-1 rounded-full bg-primary-500"
                disabled={closed || hasApplied || Boolean(reapplyDate) || isCheckingDocuments}
                onPress={handleApply}
              >
                <ButtonText className="font-bold text-typography-0">
                  {closed
                    ? "No longer available"
                    : !isAuthenticated
                    ? "Sign Up to Apply"
                    : hasApplied
                    ? "Applied"
                    : reapplyDate
                    ? `Apply again from ${formatInstantDate(reapplyDate.toISOString())}`
                    : isCheckingDocuments
                      ? "Checking documents…"
                      : "Apply Now"}
                </ButtonText>
              </Button>
            </HStack>
          </>
        ) : isError && !notFound ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : null}
      </Loader>
    </Box>
  );
}

type QuickStatProps = {
  icon: LucideIcon;
  label: string;
};

const COMPLIANCE_HINT =
  "The landlord has entered a registration number and an in-date electrical safety certificate, and none of the certificates they added has expired. Seek does not inspect the documents.";

function QuickStat({ icon: StatIcon, label }: QuickStatProps) {
  const colors = useSeekTheme();
  return (
    <VStack
      className="flex-1 items-center gap-2 rounded-2xl px-1 py-3"
      style={{ backgroundColor: colors.surface }}
    >
      <StatIcon color={colors.accent} size={21} />
      <Text className="text-center text-xs font-semibold text-typography-950">{label}</Text>
    </VStack>
  );
}

type SectionProps = React.PropsWithChildren<{ title: string }>;

function Section({ title, children }: SectionProps) {
  return (
    <VStack className="gap-3">
      <Text className="text-xl font-bold text-primary-500">{title}</Text>
      {children}
    </VStack>
  );
}

type DetailItemProps = {
  icon: LucideIcon;
  label: string;
  value: string;
};

function DetailItem({ icon: DetailIcon, label, value }: DetailItemProps) {
  const colors = useSeekTheme();
  return (
    <VStack
      className="gap-2 rounded-2xl p-4"
      style={{ backgroundColor: colors.surface, width: "48.5%" }}
    >
      <HStack className="items-center gap-2">
        <DetailIcon color={colors.accent} size={18} />
        <Text className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          {label}
        </Text>
      </HStack>
      <Text className="text-sm font-semibold leading-5 text-typography-950">{value}</Text>
    </VStack>
  );
}

const AMENITY_ICONS: Record<string, LucideIcon> = {
  bike_storage: BikeIcon,
  dishwasher: WashingMachineIcon,
  dryer: WashingMachineIcon,
  garden: FlowerIcon,
  parking: ParkingSquareIcon,
  smoke_alarm: AlarmSmokeIcon,
  tv: TvIcon,
  washing_machine: WashingMachineIcon,
  wifi: WifiIcon,
  wi_fi: WifiIcon,
};

function AmenityInfo({ amenity }: { amenity: string }) {
  const colors = useSeekTheme();
  const AmenityIcon = AMENITY_ICONS[normalizeListingToken(amenity)] ?? HouseIcon;

  return (
    <HStack
      className="items-center gap-3 rounded-2xl px-4 py-3"
      style={{ backgroundColor: colors.surface, width: "48.5%" }}
    >
      <AmenityIcon color={colors.accent} size={20} />
      <Text className="flex-1 text-sm font-medium text-typography-950">
        {formatAmenity(amenity)}
      </Text>
    </HStack>
  );
}
