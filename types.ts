
export interface PokemonRef {
  name: string;
  url: string;
  id: number;
}

export interface PokemonCollectionStatus {
  common: boolean;
  holo: boolean;
  fullArt: boolean;
  ir: boolean;
}

export type CollectionState = Record<number, PokemonCollectionStatus>;

export type VariantKey = keyof PokemonCollectionStatus;

export const VARIANT_LABELS: Record<VariantKey, string> = {
  common: "Common",
  holo: "Holo",
  fullArt: "Full Art/EX",
  ir: "IR"
};
