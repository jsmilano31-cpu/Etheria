/**
 * Centralized registry of verified CC0 GLB assets in public/assets/models/.
 * Keeping paths centralized prevents broken references and supports resilient fallbacks.
 */

export const MODEL_PATHS = {
  characters: {
    explorerA: "/assets/models/characters/character-raider.glb",
    explorerB: "/assets/models/characters/character-male-a.glb",
    knight: "/assets/models/characters/character-knight.glb",
    raider: "/assets/models/characters/character-female-a.glb",
  },
  nature: {
    treeOak: "/assets/models/nature/tree_oak.glb",
    treeOakDark: "/assets/models/nature/tree_oak_dark.glb",
    treeDetailed: "/assets/models/nature/tree_detailed.glb",
    treeDetailedDark: "/assets/models/nature/tree_detailed_dark.glb",
    treePineTallA: "/assets/models/nature/tree_pineTallA_detailed.glb",
    treePineTallB: "/assets/models/nature/tree_pineTallB_detailed.glb",
    treePineRound: "/assets/models/nature/tree_pineRoundA.glb",
    treeFat: "/assets/models/nature/tree_fat.glb",
    treePlateauDark: "/assets/models/nature/tree_plateau_dark.glb",
    rockLargeA: "/assets/models/nature/rock_largeA.glb",
    rockLargeB: "/assets/models/nature/rock_largeB.glb",
    rockLargeC: "/assets/models/nature/rock_largeC.glb",
    rockTallA: "/assets/models/nature/rock_tallA.glb",
    rockTallB: "/assets/models/nature/rock_tallB.glb",
    rockSmallA: "/assets/models/nature/rock_smallA.glb",
    rockSmallFlat: "/assets/models/nature/rock_smallFlatA.glb",
    cliffCave: "/assets/models/nature/cliff_cave_rock.glb",
    cliffLarge: "/assets/models/nature/cliff_large_rock.glb",
    mushroomRedGroup: "/assets/models/nature/mushroom_redGroup.glb",
    mushroomTanGroup: "/assets/models/nature/mushroom_tanGroup.glb",
    mushroomTanTall: "/assets/models/nature/mushroom_tanTall.glb",
    flowerYellow: "/assets/models/nature/flower_yellowA.glb",
    flowerPurple: "/assets/models/nature/flower_purpleA.glb",
    lilyLarge: "/assets/models/nature/lily_large.glb",
    logLarge: "/assets/models/nature/log_large.glb",
    stumpOld: "/assets/models/nature/stump_old.glb",
    bushLarge: "/assets/models/nature/plant_bushLarge.glb",
    bushDetailed: "/assets/models/nature/plant_bushDetailed.glb",
    fernShort: "/assets/models/nature/plant_flatShort.glb",
    bridgeWood: "/assets/models/nature/bridge_woodRound.glb",
    bridgeStone: "/assets/models/nature/bridge_stoneRound.glb",
    campfireStones: "/assets/models/nature/campfire_stones.glb",
    tentClosed: "/assets/models/nature/tent_detailedClosed.glb",
    statueObelisk: "/assets/models/nature/statue_obelisk.glb",
    statueColumnDamaged: "/assets/models/nature/statue_columnDamaged.glb",
    statueRing: "/assets/models/nature/statue_ring.glb",
    stoneTall: "/assets/models/nature/stone_tallA.glb",
  },
  ruins: {
    altarStone: "/assets/models/ruins/altar-stone.glb",
    pillarObelisk: "/assets/models/ruins/pillar-obelisk.glb",
    pillarLarge: "/assets/models/ruins/pillar-large.glb",
    stoneWallDamaged: "/assets/models/ruins/stone-wall-damaged.glb",
    stoneWallCurve: "/assets/models/ruins/stone-wall-curve.glb",
    stoneWallColumn: "/assets/models/ruins/stone-wall-column.glb",
    lanternGlass: "/assets/models/ruins/lantern-glass.glb",
    candleMultiple: "/assets/models/ruins/candle-multiple.glb",
    fireBasket: "/assets/models/ruins/fire-basket.glb",
    bench: "/assets/models/ruins/bench.glb",
    debris: "/assets/models/ruins/debris.glb",
    cryptSmall: "/assets/models/ruins/crypt-small.glb",
  },
  hamlet: {
    wallDoor: "/assets/models/hamlet/wall-door.glb",
    wallWindow: "/assets/models/hamlet/wall-window-glass.glb",
    wallWood: "/assets/models/hamlet/wall-wood.glb",
    roofGable: "/assets/models/hamlet/roof-gable.glb",
    roofHighGable: "/assets/models/hamlet/roof-high-gable.glb",
    fountainRound: "/assets/models/hamlet/fountain-round-detail.glb",
    lantern: "/assets/models/hamlet/lantern.glb",
    cart: "/assets/models/hamlet/cart.glb",
    fenceBroken: "/assets/models/hamlet/fence-broken.glb",
    fence: "/assets/models/hamlet/fence.glb",
    stallBench: "/assets/models/hamlet/stall-bench.glb",
    pillarStone: "/assets/models/hamlet/pillar-stone.glb",
    pillarWood: "/assets/models/hamlet/pillar-wood.glb",
  },
  castle: {
    gate: "/assets/models/castle/gate.glb",
    towerArch: "/assets/models/castle/tower-square-arch.glb",
    stairsStone: "/assets/models/castle/stairs-stone.glb",
    bridgeStraight: "/assets/models/castle/bridge-straight.glb",
    wallHalf: "/assets/models/castle/wall-half.glb",
  },
} as const;

export type AvatarKey = keyof typeof MODEL_PATHS.characters;

export const AVATAR_OPTIONS: { key: AvatarKey; label: string; description: string }[] = [
  {
    key: "explorerA",
    label: "Wayfarer",
    description:
      "Hooded emerald cloak, weathered expedition pack, brass lantern, and runic walking staff.",
  },
  {
    key: "explorerB",
    label: "Archivist",
    description:
      "Deep jade scholar mantle, golden circlet, rolled scroll pack, and luminous lantern.",
  },
  {
    key: "raider",
    label: "Trailblazer",
    description:
      "Moss-and-ochre ranger hat and cloak with woodland satchel and warm amber lantern.",
  },
  {
    key: "knight",
    label: "Shrine Warden",
    description: "Emerald-and-gold crested mantle honoring the ancient keepers of the World Tree.",
  },
];
