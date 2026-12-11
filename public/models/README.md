# Anatomy GLB assets

Place the real anatomical models in this folder using EXACTLY these file names
(see src/data/anatomyAssets.ts to rename or add layers):

| File            | Layer        | Notes                                   |
|-----------------|--------------|-----------------------------------------|
| skin.glb        | Skin         | Full body, head to feet                 |
| muscles.glb     | Muscles      | Same origin/scale as skin               |
| skeleton.glb    | Skeleton     | Same origin/scale as skin               |
| brain.glb       | Brain        | Selectable organ                        |
| heart.glb       | Heart        | Selectable organ                        |
| lungs.glb       | Lungs        | Selectable organ                        |
| digestive.glb   | Digestive    | Selectable organ system                 |
| nervous.glb     | Nervous      | Selectable system                       |
| circulatory.glb | Circulatory  | Selectable system                       |

All files must share one coordinate system (same origin, scale, orientation: Y up,
feet at the bottom). If your models arrive as ONE file with named nodes, set
`source` + `node` on the layers in src/data/anatomyAssets.ts.
