import { z } from "zod";
import type { RegionManifest } from "@/types/game";

export const regionManifestSchema = z.object({
  id: z.enum(["region.nexus", "region.verdant_hollow"]),
  name: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(1),
  scenePath: z.string().min(1),
  spawn: z.object({
    position: z.tuple([z.number(), z.number(), z.number()]),
    rotation: z.number(),
  }),
  returnSpawn: z
    .object({
      position: z.tuple([z.number(), z.number(), z.number()]),
      rotation: z.number(),
    })
    .optional(),
  bounds: z.object({
    shape: z.enum(["circle", "box"]),
    radius: z.number().positive().optional(),
    halfExtentX: z.number().positive().optional(),
    halfExtentZ: z.number().positive().optional(),
  }),
  environment: z.object({
    background: z.string().min(1),
    fogColor: z.string().min(1),
    fogNear: z.number().nonnegative(),
    fogFar: z.number().positive(),
    ambientIntensity: z.number().nonnegative(),
    sunColor: z.string().min(1),
    sunIntensity: z.number().nonnegative(),
    sunPosition: z.tuple([z.number(), z.number(), z.number()]),
    hemiSkyColor: z.string().min(1),
    hemiGroundColor: z.string().min(1),
  }),
  audio: z.object({
    theme: z.enum(["nexus", "verdant"]),
    ambientLabel: z.string().min(1),
  }),
  discoveryIds: z.array(z.string().min(1)),
  interactableIds: z.array(z.string().min(1)),
});

export function validateRegionManifest(manifest: RegionManifest): boolean {
  const result = regionManifestSchema.safeParse(manifest);
  return result.success && manifest.environment.fogFar > manifest.environment.fogNear;
}
