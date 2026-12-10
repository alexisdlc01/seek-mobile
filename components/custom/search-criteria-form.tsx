import { Pressable } from "react-native";
import { Box } from "@/components/ui/box";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  Slider,
  SliderFilledTrack,
  SliderThumb,
  SliderTrack,
} from "@/components/ui/slider";
import type { SearchCriteriaDto } from "@/src/api/seek-api/model";

export type SearchCriteriaValue = Omit<SearchCriteriaDto, "savedAt">;

// Same per-person scale as the filters screen.
const MAX_RENT_PER_PERSON = 2000;
const BEDROOMS = [1, 2, 3, 4, 5];
const DISTANCES = [1, 2, 5, null];

export const toSearchCriteriaValue = (
  c?: Partial<SearchCriteriaDto> | null,
): SearchCriteriaValue => ({
  bedrooms: c?.bedrooms ?? [],
  maxRentPerPerson: c?.maxRentPerPerson ?? null,
  maxDistanceKm: c?.maxDistanceKm ?? null,
});

function Chip({
  label,
  accessibilityLabel,
  selected,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`h-12 min-w-12 flex-1 items-center justify-center rounded-full border px-2 ${
        selected
          ? "border-primary-500 bg-primary-500"
          : "border-primary-200 bg-background-card"
      }`}
    >
      <Text
        size="lg"
        className={`text-center font-semibold ${selected ? "text-typography-0" : "text-typography-950"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function SearchCriteriaForm({
  value,
  onChange,
}: {
  value: SearchCriteriaValue;
  onChange: (value: SearchCriteriaValue) => void;
}) {
  const set = (patch: Partial<SearchCriteriaValue>) =>
    onChange({ ...value, ...patch });
  const toggleBedrooms = (n: number) =>
    set({
      bedrooms: value.bedrooms.includes(n)
        ? value.bedrooms.filter((b) => b !== n)
        : [...value.bedrooms, n].sort((a, b) => a - b),
    });
  const rent = value.maxRentPerPerson ?? 0;

  return (
    <VStack className="gap-7">
      <Box className="gap-3">
        <VStack className="gap-1">
          <Text size="lg" className="font-semibold text-primary-500">
            Bedrooms
          </Text>
          <Text className="text-neutral-600">
            Pick all that suit you, or none for any size.
          </Text>
        </VStack>
        <HStack className="gap-2">
          {BEDROOMS.map((n) => {
            const label = n === 5 ? "5+" : String(n);
            return (
              <Chip
                key={n}
                label={label}
                accessibilityLabel={`${label} ${n === 1 ? "bedroom" : "bedrooms"}`}
                selected={value.bedrooms.includes(n)}
                onPress={() => toggleBedrooms(n)}
              />
            );
          })}
        </HStack>
      </Box>

      <Box className="gap-3">
        <HStack className="items-center justify-between">
          <Text size="lg" className="font-semibold text-primary-500">
            Price per person per month
          </Text>
          <Text className="font-semibold text-primary-600">
            {rent === 0 ? "No max" : `Up to £${rent.toLocaleString("en-GB")}`}
          </Text>
        </HStack>
        <Box className="px-2 py-2">
          <Slider
            size="lg"
            minValue={0}
            maxValue={MAX_RENT_PER_PERSON}
            step={50}
            value={rent}
            onChange={(v) => set({ maxRentPerPerson: v === 0 ? null : v })}
            accessibilityLabel="Maximum price per person per month. Far left means no max."
          >
            <SliderTrack>
              <SliderFilledTrack />
            </SliderTrack>
            <SliderThumb />
          </Slider>
        </Box>
      </Box>

      <Box className="gap-3">
        <VStack className="gap-1">
          <Text size="lg" className="font-semibold text-primary-500">
            Distance to the centre
          </Text>
          <Text className="text-neutral-600">
            Measured from your university campus.
          </Text>
        </VStack>
        <HStack className="gap-2">
          {DISTANCES.map((km) => (
            <Chip
              key={km ?? "any"}
              label={km === null ? "Any" : `${km} km`}
              accessibilityLabel={
                km === null ? "Any distance" : `Within ${km} kilometres`
              }
              selected={value.maxDistanceKm === km}
              onPress={() => set({ maxDistanceKm: km })}
            />
          ))}
        </HStack>
      </Box>
    </VStack>
  );
}
