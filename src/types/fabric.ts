export type WeaveType =
  | 'twill'
  | 'herringbone'
  | 'flannel'
  | 'linen'
  | 'hopsack'
  | 'birdseye'
  | 'pinstripe'
  | 'glen-check'
  | 'poplin'
  | 'oxford';

export type SeasonTag = 'all-season' | 'summer' | 'winter' | 'formal';

export type CollectionSlug =
  | 'twistair'
  | 'wool2'
  | 'flannel'
  | 'linen'
  | 'tuxedo'
  | 'shirting';

export interface Fabric {
  id: string;
  name: string;
  mill: string;
  category: 'suit' | 'shirt';
  collection: CollectionSlug;
  composition: string;
  weightGsm: number;
  weave: WeaveType;
  season: SeasonTag;
  baseColorHex: string;
  secondaryColorHex?: string;
  roughness: number;
  sheen: number;
  baseSuitPriceDkk: number;
  baseShirtPriceDkk?: number;
  inStock: boolean;
}
